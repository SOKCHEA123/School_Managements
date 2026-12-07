<?php

namespace App\Http\Controllers\Api\Admin\Finance;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class FinanceReportController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date'   => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        try {
            $startDate = $validated['start_date'] ?? null;
            $endDate   = $validated['end_date'] ?? null;

            $totalIncome   = $this->sumTableAmount('incomes', 'amount', $startDate, $endDate);
            $totalExpense  = $this->sumTableAmount('expenses', 'amount', $startDate, $endDate);
            $totalPayments = $this->sumPaymentsAmount($startDate, $endDate);

            return response()->json([
                'success' => true,
                'filters' => [
                    'start_date' => $startDate,
                    'end_date'   => $endDate,
                ],
                'data' => [
                    'total_income'   => $totalIncome,
                    'total_expense'  => $totalExpense,
                    'total_payments' => $totalPayments,
                    'net_balance'    => ($totalIncome + $totalPayments) - $totalExpense,
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('FinanceReportController@summary failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការគណនាសង្ខេបហិរញ្ញវត្ថុ',
            ], 500);
        }
    }

    public function reports(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date'   => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        try {
            $startDate = $validated['start_date'] ?? null;
            $endDate   = $validated['end_date'] ?? null;

            $totalIncome   = $this->sumTableAmount('incomes', 'amount', $startDate, $endDate);
            $totalExpense  = $this->sumTableAmount('expenses', 'amount', $startDate, $endDate);
            $totalPayments = $this->sumPaymentsAmount($startDate, $endDate);

            $incomes  = $this->fetchRows('incomes', $startDate, $endDate);
            $expenses = $this->fetchRows('expenses', $startDate, $endDate);
            $payments = $this->fetchRows('payments', $startDate, $endDate);

            return response()->json([
                'success' => true,
                'filters' => [
                    'start_date' => $startDate,
                    'end_date'   => $endDate,
                ],
                'summary' => [
                    'total_income'   => $totalIncome,
                    'total_expense'  => $totalExpense,
                    'total_payments' => $totalPayments,
                    'net_balance'    => ($totalIncome + $totalPayments) - $totalExpense,
                ],
                'data' => [
                    'incomes'  => $incomes,
                    'expenses' => $expenses,
                    'payments' => $payments,
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('FinanceReportController@reports failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការទាញយករបាយការណ៍ហិរញ្ញវត្ថុ',
            ], 500);
        }
    }

    private function sumTableAmount(string $table, string $column, ?string $startDate, ?string $endDate): float
    {
        if (!Schema::hasTable($table) || !Schema::hasColumn($table, $column)) {
            return 0.0;
        }

        $query = DB::table($table);
        $this->applyDateRange($query, $table, $startDate, $endDate);

        return (float) $query->sum($column);
    }

    private function sumPaymentsAmount(?string $startDate, ?string $endDate): float
    {
        if (!Schema::hasTable('payments')) {
            return 0.0;
        }

        $column = Schema::hasColumn('payments', 'amount_paid')
            ? 'amount_paid'
            : (Schema::hasColumn('payments', 'amount') ? 'amount' : null);

        if (!$column) {
            return 0.0;
        }

        $query = DB::table('payments');
        $this->applyDateRange($query, 'payments', $startDate, $endDate);

        return (float) $query->sum($column);
    }

    private function fetchRows(string $table, ?string $startDate, ?string $endDate)
    {
        if (!Schema::hasTable($table)) {
            return collect();
        }

        $query = DB::table($table);
        $this->applyDateRange($query, $table, $startDate, $endDate);

        return $query->orderByDesc('id')->get();
    }

    private function applyDateRange($query, string $table, ?string $startDate, ?string $endDate): void
    {
        if (!$startDate && !$endDate) {
            return;
        }

        $dateCol = collect(['payment_date', 'date', 'created_at'])
            ->first(fn (string $col) => Schema::hasColumn($table, $col));

        if (!$dateCol) {
            return;
        }

        if ($startDate) {
            $query->whereDate($dateCol, '>=', $startDate);
        }
        if ($endDate) {
            $query->whereDate($dateCol, '<=', $endDate);
        }
    }
}