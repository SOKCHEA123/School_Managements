<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\Student;
use App\Models\Teacher;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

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
}
