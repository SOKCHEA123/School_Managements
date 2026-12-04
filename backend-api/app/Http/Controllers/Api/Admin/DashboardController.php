<?php

namespace App\Http\Controllers\Api\Admin;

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
        return Attendance::whereDate('date', $date)
            ->orderByDesc('id')
            ->get(['student_id', 'status'])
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

        $growth = collect(range(11, 0))->map(function (int $monthsAgo) {
            $month = Carbon::now()->startOfMonth()->subMonths($monthsAgo);

            return [
                'name' => $month->translatedFormat('M'),
                'students' => Student::whereBetween('created_at', [
                    $month->copy()->startOfMonth(),
                    $month->copy()->endOfMonth(),
                ])->count(),
            ];
        })->values();

        $recentStudents = Student::with('classroom:id,name')
            ->latest()
            ->limit(5)
            ->get(['id', 'student_code', 'full_name_km', 'full_name_en', 'gender', 'classroom_id', 'created_at']);

        return response()->json([
            'summary' => [
                'total_students' => Student::count(),
                'total_teachers' => Teacher::count(),
                'total_classrooms' => Classroom::count(),
                'total_grades' => Grade::count(),
                'today_present' => $present,
                'today_absent' => (int) ($attendance['absent'] ?? 0),
                'today_permission' => (int) ($attendance['permission'] ?? 0),
                'today_late' => (int) ($attendance['late'] ?? 0),
                'attendance_rate' => $attendanceTotal > 0
                    ? round((($present + (int) ($attendance['late'] ?? 0)) / $attendanceTotal) * 100, 1)
                    : 0,
            ],
            'chart_student_growth' => $growth,
            'recent_students' => $recentStudents,
        ]);
    }

    public function studentStatistics(): JsonResponse
    {
        $gradeCounts = Classroom::query()
            ->leftJoin('students', 'classrooms.id', '=', 'students.classroom_id')
            ->whereBetween('classrooms.grade_level', [7, 12])
            ->selectRaw('classrooms.grade_level as grade_level, COUNT(students.id) as total')
            ->groupBy('classrooms.grade_level')
            ->get()
            ->keyBy('grade_level');
        $byGrade = collect(range(7, 12))->map(fn ($gradeLevel) => [
            'grade_level' => $gradeLevel,
            'total' => (int) ($gradeCounts->get($gradeLevel)->total ?? 0),
        ]);

        $byStream = Student::query()
            ->selectRaw('stream, COUNT(*) as total')
            ->groupBy('stream')
            ->get()
            ->mapWithKeys(fn ($row) => [$row->stream ?: 'none' => (int) $row->total]);

        $studentStream = "LOWER(COALESCE(NULLIF(NULLIF(students.stream::text, ''), 'none'), classrooms.stream::text, 'none'))";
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
                    'stream' => $stream,
                    'total' => (int) $row->total,
                ];
            });

        return response()->json([
            'total_students' => Student::count(),
            'male' => Student::whereRaw("LOWER(gender) IN ('male', 'm')")->count(),
            'female' => Student::whereRaw("LOWER(gender) IN ('female', 'f')")->count(),
            'by_grade' => $byGrade,
            'by_stream' => $byStream,
            'by_grade_stream' => $byGradeStream,
        ]);
    }

    public function teacherStatistics(): JsonResponse
    {
        return response()->json([
            'total_teachers' => Teacher::count(),
            'male' => Teacher::whereRaw("LOWER(gender) IN ('male', 'm')")->count(),
            'female' => Teacher::whereRaw("LOWER(gender) IN ('female', 'f')")->count(),
            'homeroom_count' => Teacher::whereHas('homeroomClassroom')->count(),
        ]);
    }

    public function attendanceStatistics(): JsonResponse
    {
        $today = Carbon::today();
        $todayStatuses = $this->dailyAttendanceCounts($today->toDateString());
        $todayTotal = array_sum($todayStatuses);
        $todayPresent = (int) ($todayStatuses['present'] ?? 0);
        $todayLate = (int) ($todayStatuses['late'] ?? 0);

        $weekStart = $today->copy()->subDays(6);
        $records = Attendance::whereBetween('date', [$weekStart->toDateString(), $today->toDateString()])
            ->orderByDesc('id')
            ->get(['student_id', 'date', 'status'])
            ->groupBy(fn ($row) => Carbon::parse($row->date)->toDateString());

        $weeklyTrend = collect(range(0, 6))->map(function (int $offset) use ($weekStart, $records) {
            $date = $weekStart->copy()->addDays($offset);
            $statuses = $records->get($date->toDateString(), collect())
                ->unique('student_id')
                ->countBy('status');
            $total = (int) $statuses->sum();
            $present = (int) ($statuses['present'] ?? 0);
            $late = (int) ($statuses['late'] ?? 0);

            return [
                'day' => $date->translatedFormat('D'),
                'rate' => $total > 0 ? round((($present + $late) / $total) * 100, 1) : 0,
            ];
        })->values();

        return response()->json([
            'date' => $today->toDateString(),
            'average_rate' => $todayTotal > 0 ? round((($todayPresent + $todayLate) / $todayTotal) * 100, 1) : 0,
            'present_count' => $todayPresent,
            'permission_count' => (int) ($todayStatuses['permission'] ?? 0),
            'late_count' => (int) ($todayStatuses['late'] ?? 0),
            'absent_count' => (int) ($todayStatuses['absent'] ?? 0),
            'weekly_trend' => $weeklyTrend,
        ]);
    }

    public function recentActivities(): JsonResponse
    {
        $students = Student::latest()->limit(5)
            ->get(['id', 'student_code', 'full_name_km', 'full_name_en', 'created_at'])
            ->map(fn ($student) => [
                'id' => 'student-' . $student->id,
                'user' => $student->full_name_km ?: ($student->full_name_en ?: $student->student_code),
                'action' => 'បានបញ្ចូលសិស្សថ្មី (' . $student->student_code . ')',
                'log_name' => 'Students',
                'created_at' => $student->created_at,
            ]);

        $attendance = Attendance::with('student:id,student_code,full_name_km,full_name_en')
            ->latest()->limit(5)->get()
            ->map(fn ($record) => [
                'id' => 'attendance-' . $record->id,
                'user' => $record->student?->full_name_km ?: ($record->student?->full_name_en ?: 'Student'),
                'action' => 'បានកត់ត្រាវត្តមាន៖ ' . $record->status,
                'log_name' => 'Attendance',
                'created_at' => $record->created_at,
            ]);

        $grades = Grade::with(['student:id,student_code,full_name_km,full_name_en', 'subject:id,name'])
            ->latest()->limit(5)->get()
            ->map(fn ($grade) => [
                'id' => 'grade-' . $grade->id,
                'user' => $grade->student?->full_name_km ?: ($grade->student?->full_name_en ?: 'Student'),
                'action' => 'បានបញ្ចូលពិន្ទុ ' . $grade->score . ' (' . ($grade->subject?->name ?: 'មុខវិជ្ជា') . ')',
                'log_name' => 'Grades',
                'created_at' => $grade->updated_at,
            ]);

        $activities = $students->concat($attendance)->concat($grades)
            ->sortByDesc(fn ($activity) => $activity['created_at'])
            ->take(5)
            ->values();

        return response()->json(['activities' => $activities]);
    }

    public function performance(Request $request): JsonResponse
    {
        $academicYears = Schema::hasTable('academic_years')
            ? AcademicYear::orderByDesc('id')->get(['id', 'name', 'is_current'])
            : collect();

        $academicYearId = $request->filled('academic_year_id')
            ? (int) $request->input('academic_year_id')
            : null;
        $term = $request->input('term', 'all'); // 'all', '1', '2'
        $classroomId = $request->filled('classroom_id')
            ? (int) $request->input('classroom_id')
            : null;

        $totalStudents = $classroomId
            ? Student::where('classroom_id', $classroomId)->count()
            : Student::count();

        $gradeQuery = Grade::query()
            ->with(['student:id,student_code,full_name_km,full_name_en,classroom_id', 'subject:id,name,code']);

        if ($academicYearId && Schema::hasColumn('grades', 'academic_year_id')) {
            $gradeQuery->where('academic_year_id', $academicYearId);
        }

        if (in_array((string) $term, ['1', '2'], true) && Schema::hasColumn('grades', 'semester')) {
            $gradeQuery->where('semester', (int) $term);
        }

        if ($classroomId && Schema::hasColumn('grades', 'classroom_id')) {
            $gradeQuery->where('classroom_id', $classroomId);
        }

        $grades = $gradeQuery->get();

        // Group grades by student to compute per-student averages
        $byStudent = $grades->groupBy('student_id');
        $studentAverages = $byStudent->map(function ($rows, $studentId) {
            $avg = round((float) $rows->avg('score'), 1);
            $first = $rows->first();
            $student = $first?->student;
            return [
                'student_id' => (int) $studentId,
                'classroom_id' => (int) ($student?->classroom_id ?? $first?->classroom_id ?? 0),
                'name' => $student?->full_name_km ?: ($student?->full_name_en ?: ($student?->student_code ?: "Student #{$studentId}")),
                'student_code' => $student?->student_code ?? '',
                'average' => $avg,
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
            ['key' => 'credit', 'label' => 'និទ្ទេសល្អ (60-79)', 'short' => 'Credit (60-79)', 'count' => $credit, 'percent' => $pct($credit), 'color' => '#10b981'],
            ['key' => 'pass', 'label' => 'និទ្ទេសបង្គួរ (50-59)', 'short' => 'Pass (50-59)', 'count' => $pass, 'percent' => $pct($pass), 'color' => '#3b82f6'],
            ['key' => 'average', 'label' => 'មធ្យម (40-49)', 'short' => 'Average (40-49)', 'count' => $averageTier, 'percent' => $pct($averageTier), 'color' => '#f97316'],
            ['key' => 'fail', 'label' => 'ធ្លាក់ (0-39)', 'short' => 'Fail (0-39)', 'count' => $fail, 'percent' => $pct($fail), 'color' => '#ef4444'],
        ];

        $subjectColors = ['#2563eb', '#16a34a', '#7c3aed', '#f97316', '#06b6d4', '#ec4899', '#eab308'];
        $subjectAverages = $grades->groupBy('subject_id')->values()->map(function ($rows, $idx) use ($subjectColors) {
            $subject = $rows->first()?->subject;
            return [
                'subject_id' => (int) ($subject?->id ?? 0),
                'name' => $subject?->name ?: 'មុខវិជ្ជា',
                'code' => $subject?->code ?: '',
                'average' => round((float) $rows->avg('score'), 1),
                'color' => $subjectColors[$idx % count($subjectColors)],
            ];
        })->take(7)->values();

        if ($subjectAverages->isEmpty() && Schema::hasTable('subjects')) {
            $subjectAverages = Subject::orderBy('id')->limit(5)->get()->values()->map(function ($sub, $idx) use ($subjectColors) {
                return [
                    'subject_id' => (int) $sub->id,
                    'name' => $sub->name,
                    'code' => $sub->code,
                    'average' => 0,
                    'color' => $subjectColors[$idx % count($subjectColors)],
                ];
            });
        }

        $topStudents = $studentAverages
            ->sortByDesc('average')
            ->take(5)
            ->values();

        $classrooms = Classroom::withCount('students')
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get();

        $classPerformance = $classrooms->values()->map(function ($classroom, $idx) use ($studentAverages, $grades, $subjectColors) {
            $classStudents = $studentAverages->where('classroom_id', $classroom->id);
            $cGraded = $classStudents->count();
            $cAvg = $cGraded > 0 ? round((float) $classStudents->avg('average'), 1) : 0;
            $cPassed = $classStudents->where('average', '>=', 50)->count();
            $cDist = $classStudents->where('average', '>=', 80)->count();
            $cPassRate = $cGraded > 0 ? round(($cPassed / $cGraded) * 100, 1) : 0;
            $cFailRate = $cGraded > 0 ? round((($cGraded - $cPassed) / $cGraded) * 100, 1) : 0;
            $cDistRate = $cGraded > 0 ? round(($cDist / $cGraded) * 100, 1) : 0;

            $trend = $grades->where('classroom_id', $classroom->id)
                ->groupBy('month')
                ->sortKeys()
                ->map(fn ($mRows) => round((float) $mRows->avg('score'), 1))
                ->values()
                ->all();

            return [
                'id' => $classroom->id,
                'name' => $classroom->name,
                'grade_level' => $classroom->grade_level,
                'total_students' => (int) $classroom->students_count,
                'graded_students' => $cGraded,
                'average_score' => $cAvg,
                'pass_rate' => $cPassRate,
                'distinctions' => $cDist,
                'distinction_rate' => $cDistRate,
                'fail_rate' => $cFailRate,
                'trend' => $trend,
                'color' => $subjectColors[$idx % count($subjectColors)],
            ];
        })->values();

        return response()->json([
            'academic_years' => $academicYears,
            'classrooms' => $classrooms->map(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'grade_level' => $c->grade_level])->values(),
            'summary' => [
                'total_students' => $totalStudents,
                'graded_students' => $gradedCount,
                'students_passed' => $passedCount,
                'pass_rate' => $passRate,
                'distinctions' => $distinction,
                'distinction_rate' => $distinctionRate,
                'average_score' => $overallAverage,
                'fail_rate' => $failRate,
            ],
            'result_summary' => $resultSummary,
            'subject_averages' => $subjectAverages,
            'top_students' => $topStudents,
            'class_performance' => $classPerformance,
            'updated_at' => Carbon::now()->toDateString(),
        ]);
    }
}
