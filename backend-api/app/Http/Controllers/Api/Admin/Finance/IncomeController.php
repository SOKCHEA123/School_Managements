<?php

namespace App\Http\Controllers\Api\Admin\Finance;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class IncomeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('incomes')) {
                return response()->json([
                    'success' => true,
                    'data'    => [],
                    'total'   => 0,
                ]);
            }

            $query = DB::table('incomes');

            if ($request->filled('start_date')) {
                $query->whereDate('created_at', '>=', $request->input('start_date'));
            }
            if ($request->filled('end_date')) {
                $query->whereDate('created_at', '<=', $request->input('end_date'));
            }

            $rows = $query->orderByDesc('id')->get();
            $total = (float) $rows->sum('amount');

            return response()->json([
                'success' => true,
                'data'    => $rows,
                'total'   => $total,
            ]);
        } catch (\Throwable $e) {
            Log::error('IncomeController@index failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការទាញយកទិន្នន័យចំណូល',
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'amount'      => ['required', 'numeric', 'min:0.01'],
            'category'    => ['nullable', 'string', 'max:100'],
            'date'        => ['nullable', 'date'],
            'description' => ['nullable', 'string'],
        ]);

        try {
            if (!Schema::hasTable('incomes')) {
                return response()->json([
                    'success' => false,
                    'message' => 'មិនទាន់មានតារាង incomes នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing('incomes');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('incomes')->insertGetId($payload);
            $record = DB::table('incomes')->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'message' => 'បានបន្ថែមចំណូលដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('IncomeController@store failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការបន្ថែមចំណូល',
            ], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title'       => ['sometimes', 'string', 'max:255'],
            'amount'      => ['sometimes', 'numeric', 'min:0.01'],
            'category'    => ['nullable', 'string', 'max:100'],
            'date'        => ['nullable', 'date'],
            'description' => ['nullable', 'string'],
        ]);

        try {
            if (!Schema::hasTable('incomes')) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញទិន្នន័យចំណូល'], 404);
            }

            $existing = DB::table('incomes')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញទិន្នន័យចំណូល'], 404);
            }

            $cols = Schema::getColumnListing('incomes');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table('incomes')->where('id', $id)->update($payload);
            $updated = DB::table('incomes')->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពចំណូលដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('IncomeController@update failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពចំណូល',
            ], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            if (!Schema::hasTable('incomes')) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញទិន្នន័យចំណូល'], 404);
            }

            $deleted = DB::table('incomes')->where('id', $id)->delete();
            if ($deleted === 0) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញទិន្នន័យចំណូល'], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'បានលុបទិន្នន័យចំណូលដោយជោគជ័យ',
            ]);
        } catch (\Throwable $e) {
            Log::error('IncomeController@destroy failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការលុបទិន្នន័យចំណូល',
            ], 500);
        }
    }
}