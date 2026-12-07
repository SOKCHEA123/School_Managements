<?php

namespace App\Http\Controllers\Api\Admin\Reports;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Expense;
use App\Models\Grade;
use App\Models\Income;
use App\Models\Payment;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class ReportController extends Controller
{
    public function reports(Request $request): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'data' => [
                    'students_total'   => $this->safeCount('students', Student::class),
                    'teachers_total'   => $this->safeCount('teachers', Teacher::class),
                    'classrooms_total' => $this->safeCount('classrooms', Classroom::class),
                    'grades_total'     => $this->safeCount('grades', Grade::class),
                    'attendance_total' => $this->safeCount('attendances', Attendance::class),
                    'finance_summary'  => $this->buildFinanceSummary($request),
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការទាញយករបាយការណ៍សរុប',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function studentReports(Request $request): JsonResponse
    {
        if (!Schema::hasTable('students')) {
            return response()->json(['success' => true, 'total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('students');
        $query = Student::query();

        if (in_array('classroom_id', $cols, true) && Schema::hasTable('classrooms')) {
            $query->with('classroom:id,name,grade_level');
        }

        if ($request->filled('classroom_id') && in_array('classroom_id', $cols, true)) {
            $query->where('classroom_id', $request->input('classroom_id'));
        }

        if ($request->filled('gender') && in_array('gender', $cols, true)) {
            $gender = strtolower(trim((string) $request->input('gender')));
            if (in_array($gender, ['m', 'male'], true)) {
                $query->whereRaw("LOWER(gender) IN ('m', 'male')");
            } elseif (in_array($gender, ['f', 'female'], true)) {
                $query->whereRaw("LOWER(gender) IN ('f', 'female')");
            }
        }

        $students = $query->orderByDesc('id')->get();

        return response()->json([
            'success' => true,
            'total'   => $students->count(),
            'data'    => $students,
        ]);
    }

    public function teacherReports(Request $request): JsonResponse
    {
        if (!Schema::hasTable('teachers')) {
            return response()->json(['success' => true, 'total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('teachers');
        $query = Teacher::query();

        if (method_exists(Teacher::class, 'homeroomClassroom') && Schema::hasTable('classrooms')) {
            $query->with('homeroomClassroom:id,name,grade_level');
        }

        if ($request->filled('gender') && in_array('gender', $cols, true)) {
            $gender = strtolower(trim((string) $request->input('gender')));
            if (in_array($gender, ['m', 'male'], true)) {
                $query->whereRaw("LOWER(gender) IN ('m', 'male')");
            } elseif (in_array($gender, ['f', 'female'], true)) {
                $query->whereRaw("LOWER(gender) IN ('f', 'female')");
            }
        }

        $teachers = $query->orderByDesc('id')->get();

        return response()->json([
            'success' => true,
            'total'   => $teachers->count(),
            'data'    => $teachers,
        ]);
    }

    public function attendanceReports(Request $request): JsonResponse
    {
        if (!Schema::hasTable('attendances')) {
            return response()->json(['success' => true, 'total' => 0, 'summary' => [], 'data' => []]);
        }

        $cols = Schema::getColumnListing('attendances');
        $query = Attendance::query();

        if (in_array('student_id', $cols, true) && Schema::hasTable('students')) {
            $query->with('student:id,student_code,full_name_km,full_name_en,classroom_id');
        }

        $dateCol = in_array('date', $cols, true)
            ? 'date'
            : (in_array('attendance_date', $cols, true) ? 'attendance_date' : null);

        if ($dateCol) {
            if ($request->filled('start_date')) {
                $query->whereDate($dateCol, '>=', $request->input('start_date'));
            }
            if ($request->filled('end_date')) {
                $query->whereDate($dateCol, '<=', $request->input('end_date'));
            }
            if ($request->filled('date')) {
                $query->whereDate($dateCol, $request->input('date'));
            }
        }

        if ($request->filled('status') && in_array('status', $cols, true)) {
            $query->where('status', $request->input('status'));
        }

        $records = $query->orderByDesc('id')->get();
        $summary = in_array('status', $cols, true)
            ? $records->countBy('status')->all()
            : [];

        return response()->json([
            'success' => true,
            'total'   => $records->count(),
            'summary' => $summary,
            'data'    => $records,
        ]);
    }

    public function examReports(Request $request): JsonResponse
    {
        if (!Schema::hasTable('grades')) {
            return response()->json(['success' => true, 'total' => 0, 'average_score' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('grades');
        $query = Grade::query();

        $relations = [];
        if (in_array('student_id', $cols, true) && Schema::hasTable('students')) {
            $relations[] = 'student:id,student_code,full_name_km,full_name_en,classroom_id';
        }
        if (in_array('subject_id', $cols, true) && Schema::hasTable('subjects')) {
            $relations[] = 'subject:id,name,code';
        }
        if (!empty($relations)) {
            $query->with($relations);
        }

        if ($request->filled('classroom_id') && in_array('classroom_id', $cols, true)) {
            $query->where('classroom_id', $request->input('classroom_id'));
        }
        if ($request->filled('subject_id') && in_array('subject_id', $cols, true)) {
            $query->where('subject_id', $request->input('subject_id'));
        }
        if ($request->filled('semester') && in_array('semester', $cols, true)) {
            $query->where('semester', $request->input('semester'));
        }

        $grades = $query->orderByDesc('id')->get();
        $avgScore = in_array('score', $cols, true) && $grades->isNotEmpty()
            ? round((float) $grades->avg('score'), 2)
            : 0;

        return response()->json([
            'success'       => true,
            'total'         => $grades->count(),
            'average_score' => $avgScore,
            'data'          => $grades,
        ]);
    }

    public function finance(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date'   => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        return response()->json([
            'success' => true,
            'filters' => [
                'start_date' => $validated['start_date'] ?? null,
                'end_date'   => $validated['end_date'] ?? null,
            ],
            'data' => $this->buildFinanceSummary($request),
        ]);
    }

    public function exportReport(Request $request): JsonResponse
    {
        $format = strtolower((string) $request->input('format', 'json'));
        $type = (string) $request->input('type', 'overview');

        return response()->json([
            'success' => true,
            'message' => 'បានត្រៀមទិន្នន័យសម្រាប់នាំចេញរបាយការណ៍',
            'export'  => [
                'type'         => $type,
                'format'       => $format,
                'generated_at' => now()->toDateTimeString(),
            ],
        ]);
    }

    public function exportByFormat(Request $request, string $format): JsonResponse
    {
        $request->merge(['format' => $format]);

        return $this->exportReport($request);
    }

    private function safeCount(string $table, string $modelClass): int
    {
        if (!Schema::hasTable($table)) {
            return 0;
        }

        return (int) $modelClass::query()->count();
    }

    private function buildFinanceSummary(Request $request): array
    {
        $startDate = $request->input('start_date');
        $endDate   = $request->input('end_date');

        $totalIncome   = $this->sumTable('incomes', Income::class, ['amount'], $startDate, $endDate);
        $totalExpense  = $this->sumTable('expenses', Expense::class, ['amount'], $startDate, $endDate);
        $totalPayments = $this->sumTable('payments', Payment::class, ['amount_paid', 'amount'], $startDate, $endDate);

        return [
            'total_income'   => $totalIncome,
            'total_expense'  => $totalExpense,
            'total_payments' => $totalPayments,
            'net_balance'    => ($totalIncome + $totalPayments) - $totalExpense,
        ];
    }

    /**
     * @param  array<int, string>  $candidateCols
     */
    private function sumTable(
        string $table,
        string $modelClass,
        array $candidateCols,
        ?string $startDate,
        ?string $endDate
    ): float {
        if (!Schema::hasTable($table)) {
            return 0.0;
        }

        $cols = Schema::getColumnListing($table);
        $amountCol = collect($candidateCols)->first(fn (string $col) => in_array($col, $cols, true));

        if (!$amountCol) {
            return 0.0;
        }

        $query = $modelClass::query();

        if ($startDate || $endDate) {
            $dateCol = collect(['payment_date', 'date', 'created_at'])
                ->first(fn (string $col) => in_array($col, $cols, true));

            if ($dateCol) {
                if ($startDate) {
                    $query->whereDate($dateCol, '>=', $startDate);
                }
                if ($endDate) {
                    $query->whereDate($dateCol, '<=', $endDate);
                }
            }
        }

        return (float) $query->sum($amountCol);
    }
}