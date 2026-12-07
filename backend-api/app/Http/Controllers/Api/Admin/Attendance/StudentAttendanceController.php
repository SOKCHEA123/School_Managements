<?php

namespace App\Http\Controllers\Api\Admin\Attendance;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class StudentAttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'classroom_id' => ['required', 'integer', 'exists:classrooms,id'],
            'date'         => ['nullable', 'date'],
        ]);

        try {
            $date = $request->input('date', Carbon::today()->toDateString());
            $classroomId = (int) $request->input('classroom_id');

            $studentCols = Schema::getColumnListing('students');
            $orderCol = in_array('student_code', $studentCols, true) ? 'student_code' : 'id';

            $query = Student::where('classroom_id', $classroomId);
            if (in_array('status', $studentCols, true)) {
                $query->where('status', 'active');
            }
            $students = $query->orderBy($orderCol, 'asc')->get();

            $attendances = Attendance::where('classroom_id', $classroomId)
                ->whereDate('date', $date)
                ->get()
                ->keyBy('student_id');

            $result = $students->map(function ($student) use ($attendances, $date) {
                $record = $attendances->get($student->id);

                return [
                    'student_id'   => $student->id,
                    'student_code' => $student->student_code ?? ('STU' . str_pad((string) $student->id, 4, '0', STR_PAD_LEFT)),
                    'name_km'      => $student->full_name_km ?? $student->name ?? '',
                    'name_en'      => $student->full_name_en ?? $student->name ?? '',
                    'gender'       => $student->gender ?? null,
                    'date'         => $date,
                    'status'       => $record?->status ?? 'present',
                    'reason'       => $record?->reason,
                    'is_recorded'  => (bool) $record,
                ];
            });

            return response()->json([
                'date'           => $date,
                'classroom_id'   => $classroomId,
                'total_students' => $students->count(),
                'records'        => $result,
            ]);
        } catch (\Throwable $e) {
            Log::error('StudentAttendanceController@index failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to load student attendance.',
            ], 500);
        }
    }

    public function storeBatch(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'classroom_id'               => ['required', 'integer', 'exists:classrooms,id'],
            'date'                       => ['required', 'date'],
            'attendances'                => ['required', 'array', 'min:1'],
            'attendances.*.student_id'   => ['required', 'integer', 'exists:students,id'],
            'attendances.*.status'       => ['required', 'string', 'in:present,permission,absent,late'],
            'attendances.*.reason'       => ['nullable', 'string', 'max:255'],
        ]);

        $date = $validated['date'];
        $classroomId = (int) $validated['classroom_id'];
        $userId = $request->user()?->id;

        try {
            return DB::transaction(function () use ($validated, $date, $classroomId, $userId) {
                $count = 0;

                foreach ($validated['attendances'] as $item) {
                    Attendance::updateOrCreate(
                        [
                            'student_id' => $item['student_id'],
                            'date'       => $date,
                        ],
                        [
                            'classroom_id' => $classroomId,
                            'status'       => $item['status'],
                            'reason'       => $item['reason'] ?? null,
                            'recorded_by'  => $userId,
                        ]
                    );
                    $count++;
                }

                return response()->json([
                    'message'      => "បានកត់ត្រាវត្តមានចំនួន {$count} នាក់ ដោយជោគជ័យ",
                    'date'         => $date,
                    'classroom_id' => $classroomId,
                    'saved_count'  => $count,
                ]);
            });
        } catch (\Throwable $e) {
            Log::error('StudentAttendanceController@storeBatch failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការរក្សាទុកវត្តមាន',
            ], 500);
        }
    }

    public function summary(Request $request): JsonResponse
    {
        try {
            $classroomId = $request->input('classroom_id');
            $month = (int) $request->input('month', Carbon::now()->month);
            $year = (int) $request->input('year', Carbon::now()->year);

            $query = Attendance::whereYear('date', $year);

            if ($month > 0) {
                $query->whereMonth('date', $month);
            }

            if ($classroomId) {
                $query->where('classroom_id', $classroomId);
            }

            $records = $query->get();

            $totalPresent = $records->where('status', 'present')->count();
            $totalPermission = $records->where('status', 'permission')->count();
            $totalAbsent = $records->where('status', 'absent')->count();
            $totalLate = $records->where('status', 'late')->count();
            $totalAll = $records->count();

            $attendanceRate = $totalAll > 0
                ? round((($totalPresent + $totalLate) / $totalAll) * 100, 1)
                : 0.0;

            return response()->json([
                'year'             => $year,
                'month'            => $month,
                'classroom_id'     => $classroomId,
                'total_records'    => $totalAll,
                'present_count'    => $totalPresent,
                'permission_count' => $totalPermission,
                'absent_count'     => $totalAbsent,
                'late_count'       => $totalLate,
                'attendance_rate'  => $attendanceRate,
            ]);
        } catch (\Throwable $e) {
            Log::error('StudentAttendanceController@summary failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to load attendance summary.',
            ], 500);
        }
    }

    public function daily(Request $request): JsonResponse
    {
        try {
            $date = $request->input('date', Carbon::today()->toDateString());

            $counts = Attendance::query()
                ->whereDate('date', $date)
                ->selectRaw('status, COUNT(*) as aggregate')
                ->groupBy('status')
                ->pluck('aggregate', 'status');

            $present = (int) ($counts['present'] ?? 0);
            $permission = (int) ($counts['permission'] ?? 0);
            $late = (int) ($counts['late'] ?? 0);
            $absent = (int) ($counts['absent'] ?? 0);
            $totalRecorded = $present + $permission + $late + $absent;
            $rate = $totalRecorded > 0
                ? round((($present + $late) / $totalRecorded) * 100, 1)
                : 0.0;

            return response()->json([
                'date' => $date,
                'summary' => [
                    'total_students'  => Student::count(),
                    'present'         => $present,
                    'permission'      => $permission,
                    'late'            => $late,
                    'absent'          => $absent,
                    'attendance_rate' => $rate,
                ],
                'by_grade' => [],
            ]);
        } catch (\Throwable $e) {
            Log::error('StudentAttendanceController@daily failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to load daily attendance.',
            ], 500);
        }
    }

    public function monthly(Request $request): JsonResponse
    {
        try {
            $month = (int) $request->input('month', Carbon::now()->month);
            $year = (int) $request->input('year', Carbon::now()->year);

            $records = Attendance::whereYear('date', $year)
                ->whereMonth('date', $month)
                ->get();

            $total = $records->count();
            $attended = $records->whereIn('status', ['present', 'late'])->count();
            $monthlyAverage = $total > 0 ? round(($attended / $total) * 100, 1) : 0.0;

            return response()->json([
                'year'             => $year,
                'month'            => $month,
                'monthly_average'  => $monthlyAverage,
                'weeks'            => [],
            ]);
        } catch (\Throwable $e) {
            Log::error('StudentAttendanceController@monthly failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to load monthly attendance.',
            ], 500);
        }
    }

    public function absentLateList(Request $request): JsonResponse
    {
        try {
            $date = $request->input('date', Carbon::today()->toDateString());

            $records = Attendance::with('student')
                ->whereDate('date', $date)
                ->whereIn('status', ['absent', 'late', 'permission'])
                ->get();

            return response()->json([
                'date'    => $date,
                'records' => $records,
            ]);
        } catch (\Throwable $e) {
            Log::error('StudentAttendanceController@absentLateList failed: ' . $e->getMessage());

            return response()->json([
                'date'    => $request->input('date', Carbon::today()->toDateString()),
                'records' => [],
            ], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        $record = Attendance::with('student')->findOrFail($id);

        return response()->json($record);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:present,permission,absent,late'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $record = Attendance::findOrFail($id);
        $record->update($validated);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពវត្តមានដោយជោគជ័យ',
            'data'    => $record->fresh(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $record = Attendance::findOrFail($id);
        $record->delete();

        return response()->json(['message' => 'បានលុបកំណត់ត្រាវត្តមានដោយជោគជ័យ']);
    }
}