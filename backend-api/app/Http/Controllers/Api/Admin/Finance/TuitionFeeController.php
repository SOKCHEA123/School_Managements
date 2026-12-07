<?php

namespace App\Http\Controllers\Api\Admin\Finance;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class TuitionFeeController extends Controller
{
    public function fees(Request $request): JsonResponse
    {
        try {
            $table = $this->resolveFeeTable();
            if (!$table) {
                return response()->json([
                    'success' => true,
                    'data'    => [],
                ]);
            }

            $query = DB::table($table);

            if ($request->filled('grade_level') && Schema::hasColumn($table, 'grade_level')) {
                $query->where('grade_level', $request->input('grade_level'));
            }

            if ($request->filled('academic_year_id') && Schema::hasColumn($table, 'academic_year_id')) {
                $query->where('academic_year_id', $request->input('academic_year_id'));
            }

            $fees = $query->orderByDesc('id')->get();

            return response()->json([
                'success' => true,
                'data'    => $fees,
            ]);
        } catch (\Throwable $e) {
            Log::error('TuitionFeeController@fees failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការទាញយកទិន្នន័យថ្លៃសិក្សា',
            ], 500);
        }
    }

    public function storeFee(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'            => ['required', 'string', 'max:255'],
            'amount'           => ['required', 'numeric', 'min:0'],
            'grade_level'      => ['nullable', 'integer'],
            'academic_year_id' => ['nullable', 'integer'],
            'frequency'        => ['nullable', 'string', 'max:50'],
            'description'      => ['nullable', 'string'],
            'is_active'        => ['nullable', 'boolean'],
        ]);

        try {
            $table = $this->resolveFeeTable();
            if (!$table) {
                return response()->json([
                    'success' => false,
                    'message' => 'មិនទាន់មានតារាង tuition_fees នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing($table);
            $payload = array_intersect_key(
                array_merge(['is_active' => true], $validated),
                array_flip($cols)
            );

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table($table)->insertGetId($payload);
            $record = DB::table($table)->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'message' => 'បានបង្កើតថ្លៃសិក្សាដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('TuitionFeeController@storeFee failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការបង្កើតថ្លៃសិក្សា',
            ], 500);
        }
    }

    public function updateFee(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title'            => ['sometimes', 'string', 'max:255'],
            'amount'           => ['sometimes', 'numeric', 'min:0'],
            'grade_level'      => ['nullable', 'integer'],
            'academic_year_id' => ['nullable', 'integer'],
            'frequency'        => ['nullable', 'string', 'max:50'],
            'description'      => ['nullable', 'string'],
            'is_active'        => ['nullable', 'boolean'],
        ]);

        try {
            $table = $this->resolveFeeTable();
            if (!$table) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញថ្លៃសិក្សា'], 404);
            }

            $existing = DB::table($table)->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញថ្លៃសិក្សា'], 404);
            }

            $cols = Schema::getColumnListing($table);
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table($table)->where('id', $id)->update($payload);
            $updated = DB::table($table)->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពថ្លៃសិក្សាដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('TuitionFeeController@updateFee failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពថ្លៃសិក្សា',
            ], 500);
        }
    }

    public function destroyFee(int $id): JsonResponse
    {
        try {
            $table = $this->resolveFeeTable();
            if (!$table) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញថ្លៃសិក្សា'], 404);
            }

            $deleted = DB::table($table)->where('id', $id)->delete();
            if ($deleted === 0) {
                return response()->json(['success' => false, 'message' => 'រកមិនឃើញថ្លៃសិក្សា'], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'បានលុបថ្លៃសិក្សាដោយជោគជ័យ',
            ]);
        } catch (\Throwable $e) {
            Log::error('TuitionFeeController@destroyFee failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការលុបថ្លៃសិក្សា',
            ], 500);
        }
    }

    private function resolveFeeTable(): ?string
    {
        foreach (['tuition_fees', 'fees'] as $table) {
            if (Schema::hasTable($table)) {
                return $table;
            }
        }

        return null;
    }
}