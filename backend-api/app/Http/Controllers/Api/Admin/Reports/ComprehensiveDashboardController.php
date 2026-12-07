<?php

namespace App\Http\Controllers\Api\Admin\Reports;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Expense;
use App\Models\Income;
use App\Models\Payment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class ComprehensiveDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $today = now()->toDateString();

            return response()->json([
                'success' => true,
                'data' => [
                    'students'         => ['total' => $this->safeCount(Student::class, 'students')],
                    'teachers'         => ['total' => $this->safeCount(Teacher::class, 'teachers')],
                    'staff'            => ['total' => $this->safeCount(User::class, 'users')],
                    'classrooms'       => ['total' => $this->safeCount(Classroom::class, 'classrooms')],
                    'attendance_today' => $this->todayAttendanceCounts($today),
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('ComprehensiveDashboardController@index failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to load dashboard overview.',
            ], 500);
        }
    }

    public function financeSummary(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date'   => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        try {
            $startDate = $validated['start_date'] ?? null;
            $endDate   = $validated['end_date'] ?? null;

            $totalIncome   = $this->sumModelAmount(Income::class, 'incomes', ['amount'], $startDate, $endDate);
            $totalExpense  = $this->sumModelAmount(Expense::class, 'expenses', ['amount'], $startDate, $endDate);
            $totalPayments = $this->sumModelAmount(Payment::class, 'payments', ['amount_paid', 'amount'], $startDate, $endDate);

            return response()->json([
                'success' => true,
                'data' => [
                    'total_income'   => $totalIncome,
                    'total_expense'  => $totalExpense,
                    'total_payments' => $totalPayments,
                    'net_balance'    => ($totalIncome + $totalPayments) - $totalExpense,
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('ComprehensiveDashboardController@financeSummary failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to load financial summary.',
            ], 500);
        }
    }

    private function safeCount(string $modelClass, string $table): int
    {
        if (!Schema::hasTable($table)) {
            return 0;
        }

        return (int) $modelClass::query()->count();
    }

    /**
     * @return array{present: int, absent: int, late: int, excused: int}
     */
    private function todayAttendanceCounts(string $today): array
    {
        $default = [
            'present' => 0,
            'absent'  => 0,
            'late'    => 0,
            'excused' => 0,
        ];

        if (!Schema::hasTable('attendances')) {
            return $default;
        }

        $cols = Schema::getColumnListing('attendances');
        $dateCol = in_array('date', $cols, true)
            ? 'date'
            : (in_array('attendance_date', $cols, true) ? 'attendance_date' : null);

        if (!$dateCol || !in_array('status', $cols, true)) {
            return $default;
        }

        $attendanceCounts = Attendance::query()
            ->whereDate($dateCol, $today)
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        return [
            'present' => (int) ($attendanceCounts['present'] ?? 0),
            'absent'  => (int) ($attendanceCounts['absent'] ?? 0),
            'late'    => (int) ($attendanceCounts['late'] ?? 0),
            'excused' => (int) ($attendanceCounts['excused'] ?? 0),
        ];
    }

    /**
     * @param  array<int, string>  $candidateColumns
     */
    private function sumModelAmount(
        string $modelClass,
        string $table,
        array $candidateColumns,
        ?string $startDate,
        ?string $endDate
    ): float {
        if (!Schema::hasTable($table)) {
            return 0.0;
        }

        $cols = Schema::getColumnListing($table);
        $amountCol = collect($candidateColumns)->first(fn (string $col) => in_array($col, $cols, true));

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