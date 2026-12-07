<?php

namespace App\Http\Controllers\Api\Admin\Reports;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;
use App\Models\Subject;
use App\Models\Teacher;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    private function dailyAttendanceCounts(string $date): array
    {
        if (!Schema::hasTable('attendances')) {
            return [];
        }

        $cols = Schema::getColumnListing('attendances');
        $dateCol = in_array('date', $cols, true)
            ? 'date'
            : (in_array('attendance_date', $cols, true) ? 'attendance_date' : null);

        if (!$dateCol || !in_array('status', $cols, true) || !in_array('student_id', $cols, true)) {
            return [];
        }

        $selectCols = in_array('id', $cols, true)
            ? ['id', 'student_id', 'status']
            : ['student_id', 'status'];

        $query = Attendance::query()->whereDate($dateCol, $date);
        if (in_array('id', $cols, true)) {
            $query->orderByDesc('id');
        }

        return $query->get($selectCols)
            ->unique('student_id')
            ->countBy('status')
            ->all();
    }

    public function overview(): JsonResponse
    {
        $today = Carbon::today()->toDateString();
        $attendance = $this->dailyAttendanceCounts($today);
        $attendanceTotal = array_sum($attendance);
        $present = (int) ($attendance['present'] ?? 0);

        $hasStudents = Schema::hasTable('students');
        $studentCols = $hasStudents ? Schema::getColumnListing('students') : [];

        $growth = collect(range(11, 0))->map(function (int $monthsAgo) use ($hasStudents, $studentCols) {
            $month = Carbon::now()->startOfMonth()->subMonths($monthsAgo);
            $count = 0;

            if ($hasStudents && in_array('created_at', $studentCols, true)) {
                $count = Student::whereBetween('created_at', [
                    $month->copy()->startOfMonth(),
                    $month->copy()->endOfMonth(),
                ])->count();
            }

            return [
                'name'     => $month->translatedFormat('M'),
                'students' => $count,
            ];
        })->values();

        $recentStudents = collect();
        if ($hasStudents) {
            $query = Student::query();
            if (in_array('classroom_id', $studentCols, true) && Schema::hasTable('classrooms')) {
                $query->with('classroom:id,name');
            }

            $desiredCols = ['id', 'student_code', 'full_name_km', 'full_name_en', 'gender', 'classroom_id', 'created_at'];
            $selectCols = array_values(array_intersect($desiredCols, $studentCols));

            if (in_array('created_at', $studentCols, true)) {
                $query->latest();
            } elseif (in_array('id', $studentCols, true)) {
                $query->orderByDesc('id');
            }

            $recentStudents = $query->limit(5)->get(!empty($selectCols) ? $selectCols : ['*']);
        }

        return response()->json([
            'summary' => [
                'total_students'   => $hasStudents ? Student::count() : 0,
                'total_teachers'   => Schema::hasTable('teachers') ? Teacher::count() : 0,
                'total_classrooms' => Schema::hasTable('classrooms') ? Classroom::count() : 0,
                'total_grades'     => Schema::hasTable('grades') ? Grade::count() : 0,
                'today_present'    => $present,
                'today_absent'     => (int) ($attendance['absent'] ?? 0),
                'today_permission' => (int) ($attendance['permission'] ?? 0),
                'today_late'       => (int) ($attendance['late'] ?? 0),
                'attendance_rate'  => $attendanceTotal > 0
                    ? round((($present + (int) ($attendance['late'] ?? 0)) / $attendanceTotal) * 100, 1)
                    : 0,
            ],
            'chart_student_growth' => $growth,
            'recent_students'      => $recentStudents,
        ]);
    }

    public function studentStatistics(): JsonResponse
    {
        if (!Schema::hasTable('students')) {
            return response()->json([
                'total_students'  => 0,
                'male'            => 0,
                'female'          => 0,
                'by_grade'        => collect(range(7, 12))->map(fn ($g) => ['grade_level' => $g, 'total' => 0]),
                'by_stream'       => [],
                'by_grade_stream' => [],
            ]);
        }

        $studentCols = Schema::getColumnListing('students');
        $hasClassrooms = Schema::hasTable('classrooms');
        $classroomCols = $hasClassrooms ? Schema::getColumnListing('classrooms') : [];

        $byGrade = collect(range(7, 12))->map(fn ($gradeLevel) => [
            'grade_level' => $gradeLevel,
            'total'       => 0,
        ]);

        if (
            $hasClassrooms
            && in_array('classroom_id', $studentCols, true)
            && in_array('grade_level', $classroomCols, true)
        ) {
            $gradeCounts = Classroom::query()
                ->leftJoin('students', 'classrooms.id', '=', 'students.classroom_id')
                ->whereBetween('classrooms.grade_level', [7, 12])
                ->selectRaw('classrooms.grade_level as grade_level, COUNT(students.id) as total')
                ->groupBy('classrooms.grade_level')
                ->get()
                ->keyBy('grade_level');

            $byGrade = collect(range(7, 12))->map(fn ($gradeLevel) => [
                'grade_level' => $gradeLevel,
                'total'       => (int) ($gradeCounts->get($gradeLevel)->total ?? 0),
            ]);
        }

        $byStream = collect();
        if (in_array('stream', $studentCols, true)) {
            $byStream = Student::query()
                ->selectRaw('stream, COUNT(*) as total')
                ->groupBy('stream')
                ->get()
                ->mapWithKeys(fn ($row) => [$row->stream ?: 'none' => (int) $row->total]);
        }

        $byGradeStream = collect();
        if (
            $hasClassrooms
            && in_array('classroom_id', $studentCols, true)
            && in_array('grade_level', $classroomCols, true)
            && in_array('stream', $studentCols, true)
        ) {
            $classroomStreamExpr = in_array('stream', $classroomCols, true)
                ? 'classrooms.stream::text'
                : "'none'";

            $studentStream = "LOWER(COALESCE(NULLIF(NULLIF(students.stream::text, ''), 'none'), {$classroomStreamExpr}, 'none'))";

            $byGradeStream = Student::query()
                ->join('classrooms', 'students.classroom_id', '=', 'classrooms.id')
                ->whereBetween('classrooms.grade_level', [7, 12])
                ->selectRaw("classrooms.grade_level as grade_level, {$studentStream} as stream, COUNT(students.id) as total")
                ->groupByRaw("classrooms.grade_level, {$studentStream}")
                ->orderBy('classrooms.grade_level')
                ->get()
                ->map(function ($row) {
                    $stream = strtolower($row->stream ?: 'none');
                    if (in_array($stream, ['social', 'social-science'], true)) {
                        $stream = 'social_science';
                    }

                    return [
                        'grade_level' => (int) $row->grade_level,
                        'stream'      => $stream,
                        'total'       => (int) $row->total,
                    ];
                });
        }

        $maleCount = 0;
        $femaleCount = 0;
        if (in_array('gender', $studentCols, true)) {
            $maleCount = Student::whereRaw("LOWER(gender) IN ('male', 'm')")->count();
            $femaleCount = Student::whereRaw("LOWER(gender) IN ('female', 'f')")->count();
        }

        return response()->json([
            'total_students'  => Student::count(),
            'male'            => $maleCount,
            'female'          => $femaleCount,
            'by_grade'        => $byGrade,
            'by_stream'       => $byStream,
            'by_grade_stream' => $byGradeStream,
        ]);
    }

    public function teacherStatistics(): JsonResponse
    {
        if (!Schema::hasTable('teachers')) {
            return response()->json([
                'total_teachers' => 0,
                'male'           => 0,
                'female'         => 0,
                'homeroom_count' => 0,
            ]);
        }

        $cols = Schema::getColumnListing('teachers');
        $hasHomeroomRelation = method_exists(Teacher::class, 'homeroomClassroom')
            && Schema::hasTable('classrooms')
            && Schema::hasColumn('classrooms', 'homeroom_teacher_id');

        return response()->json([
            'total_teachers' => Teacher::count(),
            'male'           => in_array('gender', $cols, true) ? Teacher::whereRaw("LOWER(gender) IN ('male', 'm')")->count() : 0,
            'female'         => in_array('gender', $cols, true) ? Teacher::whereRaw("LOWER(gender) IN ('female', 'f')")->count() : 0,
            'homeroom_count' => $hasHomeroomRelation ? Teacher::whereHas('homeroomClassroom')->count() : 0,
        ]);
    }

    public function attendanceStatistics(): JsonResponse
    {
        $today = Carbon::today();
        $todayStatuses = $this->dailyAttendanceCounts($today->toDateString());
        $todayTotal = array_sum($todayStatuses);
        $todayPresent = (int) ($todayStatuses['present'] ?? 0);
        $todayLate = (int) ($todayStatuses['late'] ?? 0);

        $weeklyTrend = collect(range(0, 6))->map(function (int $offset) use ($today) {
            return [
                'day'  => $today->copy()->subDays(6)->addDays($offset)->translatedFormat('D'),
                'rate' => 0,
            ];
        })->values();

        if (Schema::hasTable('attendances')) {
            $cols = Schema::getColumnListing('attendances');
            $dateCol = in_array('date', $cols, true)
                ? 'date'
                : (in_array('attendance_date', $cols, true) ? 'attendance_date' : null);

            if ($dateCol && in_array('status', $cols, true) && in_array('student_id', $cols, true)) {
                $weekStart = $today->copy()->subDays(6);
                $selectCols = in_array('id', $cols, true)
                    ? ['id', 'student_id', $dateCol, 'status']
                    : ['student_id', $dateCol, 'status'];

                $query = Attendance::query()->whereBetween($dateCol, [$weekStart->toDateString(), $today->toDateString()]);
                if (in_array('id', $cols, true)) {
                    $query->orderByDesc('id');
                }

                $records = $query->get($selectCols)
                    ->groupBy(fn ($row) => Carbon::parse($row->{$dateCol})->toDateString());

                $weeklyTrend = collect(range(0, 6))->map(function (int $offset) use ($weekStart, $records) {
                    $date = $weekStart->copy()->addDays($offset);
                    $statuses = $records->get($date->toDateString(), collect())
                        ->unique('student_id')
                        ->countBy('status');

                    $total = (int) $statuses->sum();
                    $present = (int) ($statuses['present'] ?? 0);
                    $late = (int) ($statuses['late'] ?? 0);

                    return [
                        'day'  => $date->translatedFormat('D'),
                        'rate' => $total > 0 ? round((($present + $late) / $total) * 100, 1) : 0,
                    ];
                })->values();
            }
        }

        return response()->json([
            'date'             => $today->toDateString(),
            'average_rate'     => $todayTotal > 0 ? round((($todayPresent + $todayLate) / $todayTotal) * 100, 1) : 0,
            'present_count'    => $todayPresent,
            'permission_count' => (int) ($todayStatuses['permission'] ?? 0),
            'late_count'       => $todayLate,
            'absent_count'     => (int) ($todayStatuses['absent'] ?? 0),
            'weekly_trend'     => $weeklyTrend,
        ]);
    }

    public function recentActivities(): JsonResponse
    {
        $activities = collect();

        if (Schema::hasTable('students')) {
            $studentCols = Schema::getColumnListing('students');
            $desired = ['id', 'student_code', 'full_name_km', 'full_name_en', 'created_at'];
            $select = array_values(array_intersect($desired, $studentCols));
            $query = Student::query();
            if (in_array('created_at', $studentCols, true)) {
                $query->latest();
            } elseif (in_array('id', $studentCols, true)) {
                $query->orderByDesc('id');
            }

            $students = $query->limit(5)->get(!empty($select) ? $select : ['*'])->map(function ($student) {
                $code = $student->student_code ?? '';
                $name = $student->full_name_km ?: ($student->full_name_en ?: ($code ?: 'Student'));

                return [
                    'id'         => 'student-' . $student->id,
                    'user'       => $name,
                    'action'     => 'បានបញ្ចូលសិស្សថ្មី' . ($code !== '' ? " ({$code})" : ''),
                    'log_name'   => 'Students',
                    'created_at' => $student->created_at ?? null,
                ];
            });
            $activities = $activities->concat($students);
        }

        if (Schema::hasTable('attendances')) {
            $attCols = Schema::getColumnListing('attendances');
            $query = Attendance::query();
            if (in_array('student_id', $attCols, true) && Schema::hasTable('students')) {
                $query->with('student:id,student_code,full_name_km,full_name_en');
            }
            if (in_array('created_at', $attCols, true)) {
                $query->latest();
            } elseif (in_array('id', $attCols, true)) {
                $query->orderByDesc('id');
            }

            $attendance = $query->limit(5)->get()->map(function ($record) {
                $student = $record->student ?? null;

                return [
                    'id'         => 'attendance-' . $record->id,
                    'user'       => $student?->full_name_km ?: ($student?->full_name_en ?: 'Student'),
                    'action'     => 'បានកត់ត្រាវត្តមាន៖ ' . ($record->status ?? ''),
                    'log_name'   => 'Attendance',
                    'created_at' => $record->created_at ?? null,
                ];
            });
            $activities = $activities->concat($attendance);
        }

        if (Schema::hasTable('grades')) {
            $gradeCols = Schema::getColumnListing('grades');
            $query = Grade::query();
            $relations = [];
            if (in_array('student_id', $gradeCols, true) && Schema::hasTable('students')) {
                $relations[] = 'student:id,student_code,full_name_km,full_name_en';
            }
            if (in_array('subject_id', $gradeCols, true) && Schema::hasTable('subjects')) {
                $relations[] = 'subject:id,name';
            }
            if (!empty($relations)) {
                $query->with($relations);
            }
            if (in_array('updated_at', $gradeCols, true)) {
                $query->orderByDesc('updated_at');
            } elseif (in_array('id', $gradeCols, true)) {
                $query->orderByDesc('id');
            }

            $grades = $query->limit(5)->get()->map(function ($grade) {
                $student = $grade->student ?? null;
                $subject = $grade->subject ?? null;

                return [
                    'id'         => 'grade-' . $grade->id,
                    'user'       => $student?->full_name_km ?: ($student?->full_name_en ?: 'Student'),
                    'action'     => 'បានបញ្ចូលពិន្ទុ ' . ($grade->score ?? 0) . ' (' . ($subject?->name ?: 'មុខវិជ្ជា') . ')',
                    'log_name'   => 'Grades',
                    'created_at' => $grade->updated_at ?? ($grade->created_at ?? null),
                ];
            });
            $activities = $activities->concat($grades);
        }

        $sorted = $activities
            ->sortByDesc(fn ($activity) => $activity['created_at'])
            ->take(5)
            ->values();

        return response()->json(['activities' => $sorted]);
    }

    public function performance(Request $request): JsonResponse
    {
        $academicYears = Schema::hasTable('academic_years')
            ? AcademicYear::orderByDesc('id')->get(['id', 'name', 'is_current'])
            : collect();

        $academicYearId = $request->filled('academic_year_id')
            ? (int) $request->input('academic_year_id')
            : null;
        $term = $request->input('term', 'all');
        $classroomId = $request->filled('classroom_id')
            ? (int) $request->input('classroom_id')
            : null;

        $hasStudents = Schema::hasTable('students');
        $studentCols = $hasStudents ? Schema::getColumnListing('students') : [];

        $totalStudents = 0;
        if ($hasStudents) {
            $totalStudents = ($classroomId && in_array('classroom_id', $studentCols, true))
                ? Student::where('classroom_id', $classroomId)->count()
                : Student::count();
        }

        $grades = collect();
        $gradeCols = Schema::hasTable('grades') ? Schema::getColumnListing('grades') : [];

        if (Schema::hasTable('grades')) {
            $gradeQuery = Grade::query();
            $relations = [];
            if (in_array('student_id', $gradeCols, true) && $hasStudents) {
                $studentSelectCols = array_values(array_intersect(
                    ['id', 'student_code', 'full_name_km', 'full_name_en', 'classroom_id'],
                    $studentCols
                ));
                $relations[] = 'student:' . implode(',', !empty($studentSelectCols) ? $studentSelectCols : ['id']);
            }
            if (in_array('subject_id', $gradeCols, true) && Schema::hasTable('subjects')) {
                $relations[] = 'subject:id,name,code';
            }
            if (!empty($relations)) {
                $gradeQuery->with($relations);
            }

            if ($academicYearId && in_array('academic_year_id', $gradeCols, true)) {
                $gradeQuery->where('academic_year_id', $academicYearId);
            }

            if (in_array((string) $term, ['1', '2'], true) && in_array('semester', $gradeCols, true)) {
                $gradeQuery->where('semester', (int) $term);
            }

            if ($classroomId && in_array('classroom_id', $gradeCols, true)) {
                $gradeQuery->where('classroom_id', $classroomId);
            }

            $grades = $gradeQuery->get();
        }

        $byStudent = $grades->groupBy('student_id');
        $studentAverages = $byStudent->map(function ($rows, $studentId) {
            $avg = round((float) $rows->avg('score'), 1);
            $first = $rows->first();
            $student = $first?->student;

            return [
                'student_id'   => (int) $studentId,
                'classroom_id' => (int) ($student?->classroom_id ?? $first?->classroom_id ?? 0),
                'name'         => $student?->full_name_km ?: ($student?->full_name_en ?: ($student?->student_code ?: "Student #{$studentId}")),
                'student_code' => $student?->student_code ?? '',
                'average'      => $avg,
            ];
        })->values();

        $gradedCount = $studentAverages->count();
        $distinction = $studentAverages->where('average', '>=', 80)->count();
        $credit = $studentAverages->where('average', '>=', 60)->where('average', '<', 80)->count();
        $pass = $studentAverages->where('average', '>=', 50)->where('average', '<', 60)->count();
        $averageTier = $studentAverages->where('average', '>=', 40)->where('average', '<', 50)->count();
        $fail = $studentAverages->where('average', '<', 40)->count();

        $passedCount = $distinction + $credit + $pass;
        $overallAverage = $gradedCount > 0 ? round((float) $studentAverages->avg('average'), 1) : 0;
        $passRate = $gradedCount > 0 ? round(($passedCount / $gradedCount) * 100, 1) : 0;
        $failRate = $gradedCount > 0 ? round((($averageTier + $fail) / $gradedCount) * 100, 1) : 0;
        $distinctionRate = $gradedCount > 0 ? round(($distinction / $gradedCount) * 100, 1) : 0;

        $pct = fn (int $count) => $gradedCount > 0 ? round(($count / $gradedCount) * 100, 1) : 0;

        $resultSummary = [
            ['key' => 'distinction', 'label' => 'និទ្ទេសល្អប្រសើរ (80-100)', 'short' => 'Distinction (80-100)', 'count' => $distinction, 'percent' => $pct($distinction), 'color' => '#7c3aed'],
            ['key' => 'credit',      'label' => 'និទ្ទេសល្អ (60-79)',          'short' => 'Credit (60-79)',      'count' => $credit,      'percent' => $pct($credit),      'color' => '#10b981'],
            ['key' => 'pass',        'label' => 'និទ្ទេសបង្គួរ (50-59)',      'short' => 'Pass (50-59)',        'count' => $pass,        'percent' => $pct($pass),        'color' => '#3b82f6'],
            ['key' => 'average',     'label' => 'មធ្យម (40-49)',               'short' => 'Average (40-49)',     'count' => $averageTier, 'percent' => $pct($averageTier), 'color' => '#f97316'],
            ['key' => 'fail',        'label' => 'ធ្លាក់ (0-39)',               'short' => 'Fail (0-39)',        'count' => $fail,        'percent' => $pct($fail),        'color' => '#ef4444'],
        ];

        $subjectColors = ['#2563eb', '#16a34a', '#7c3aed', '#f97316', '#06b6d4', '#ec4899', '#eab308'];
        $subjectAverages = $grades->groupBy('subject_id')->values()->map(function ($rows, $idx) use ($subjectColors) {
            $subject = $rows->first()?->subject;

            return [
                'subject_id' => (int) ($subject?->id ?? 0),
                'name'       => $subject?->name ?: 'មុខវិជ្ជា',
                'code'       => $subject?->code ?: '',
                'average'    => round((float) $rows->avg('score'), 1),
                'color'      => $subjectColors[$idx % count($subjectColors)],
            ];
        })->take(7)->values();

        if ($subjectAverages->isEmpty() && Schema::hasTable('subjects')) {
            $subjectAverages = Subject::orderBy('id')->limit(5)->get()->values()->map(function ($sub, $idx) use ($subjectColors) {
                return [
                    'subject_id' => (int) $sub->id,
                    'name'       => $sub->name,
                    'code'       => $sub->code,
                    'average'    => 0,
                    'color'      => $subjectColors[$idx % count($subjectColors)],
                ];
            });
        }

        $topStudents = $studentAverages
            ->sortByDesc('average')
            ->take(5)
            ->values();

        $classrooms = collect();
        if (Schema::hasTable('classrooms')) {
            $classroomCols = Schema::getColumnListing('classrooms');
            $cQuery = Classroom::query();
            if ($hasStudents && in_array('classroom_id', $studentCols, true)) {
                $cQuery->withCount('students');
            }
            if (in_array('grade_level', $classroomCols, true)) {
                $cQuery->orderBy('grade_level');
            }
            if (in_array('name', $classroomCols, true)) {
                $cQuery->orderBy('name');
            }
            $classrooms = $cQuery->get();
        }

        $classPerformance = $classrooms->values()->map(function ($classroom, $idx) use ($studentAverages, $grades, $gradeCols, $subjectColors) {
            $classStudents = $studentAverages->where('classroom_id', $classroom->id);
            $cGraded = $classStudents->count();
            $cAvg = $cGraded > 0 ? round((float) $classStudents->avg('average'), 1) : 0;
            $cPassed = $classStudents->where('average', '>=', 50)->count();
            $cDist = $classStudents->where('average', '>=', 80)->count();
            $cPassRate = $cGraded > 0 ? round(($cPassed / $cGraded) * 100, 1) : 0;
            $cFailRate = $cGraded > 0 ? round((($cGraded - $cPassed) / $cGraded) * 100, 1) : 0;
            $cDistRate = $cGraded > 0 ? round(($cDist / $cGraded) * 100, 1) : 0;

            $trend = [];
            if (in_array('month', $gradeCols, true)) {
                $trend = $grades->where('classroom_id', $classroom->id)
                    ->groupBy('month')
                    ->sortKeys()
                    ->map(fn ($mRows) => round((float) $mRows->avg('score'), 1))
                    ->values()
                    ->all();
            }

            return [
                'id'               => $classroom->id,
                'name'             => $classroom->name,
                'grade_level'      => $classroom->grade_level ?? null,
                'total_students'   => (int) ($classroom->students_count ?? 0),
                'graded_students'  => $cGraded,
                'average_score'    => $cAvg,
                'pass_rate'        => $cPassRate,
                'distinctions'     => $cDist,
                'distinction_rate' => $cDistRate,
                'fail_rate'        => $cFailRate,
                'trend'            => $trend,
                'color'            => $subjectColors[$idx % count($subjectColors)],
            ];
        })->values();

        return response()->json([
            'academic_years' => $academicYears,
            'classrooms'     => $classrooms->map(fn ($c) => [
                'id'          => $c->id,
                'name'        => $c->name,
                'grade_level' => $c->grade_level ?? null,
            ])->values(),
            'summary' => [
                'total_students'   => $totalStudents,
                'graded_students'  => $gradedCount,
                'students_passed'  => $passedCount,
                'pass_rate'        => $passRate,
                'distinctions'     => $distinction,
                'distinction_rate' => $distinctionRate,
                'average_score'    => $overallAverage,
                'fail_rate'        => $failRate,
            ],
            'result_summary'    => $resultSummary,
            'subject_averages'  => $subjectAverages,
            'top_students'      => $topStudents,
            'class_performance' => $classPerformance,
            'updated_at'        => Carbon::now()->toDateString(),
        ]);
    }
}