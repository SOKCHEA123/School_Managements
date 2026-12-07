<?php

namespace App\Http\Controllers\Api\Admin\Attendance;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class AttendancePermissionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $date = $request->input('date', Carbon::today()->toDateString());

        try {
            if (!Schema::hasTable('attendance_permissions')) {
                return response()->json([
                    'total' => 0,
                    'date'  => $date,
                    'data'  => [],
                ]);
            }

            $query = DB::table('attendance_permissions');
            if ($request->filled('date')) {
                $query->whereDate('date', $request->input('date'));
            }
            if ($request->filled('status')) {
                $query->where('status', $request->input('status'));
            }

            $rows = $query->orderByDesc('id')->get();

            return response()->json([
                'total' => $rows->count(),
                'date'  => $date,
                'data'  => $rows,
            ]);
        } catch (\Throwable $e) {
            Log::error('AttendancePermissionController@index failed: ' . $e->getMessage());

            return response()->json([
                'total' => 0,
                'date'  => $date,
                'data'  => [],
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer'],
            'classroom'  => ['required', 'string', 'max:50'],
            'type'       => ['required', 'string', 'in:permission,absent,late'],
            'reason'     => ['required', 'string', 'max:255'],
            'date'       => ['required', 'date'],
        ]);

        try {
            if (!Schema::hasTable('attendance_permissions')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង attendance_permissions នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing('attendance_permissions');
            $payload = array_intersect_key(
                array_merge(['status' => 'pending', 'approved_by' => null], $validated),
                array_flip($cols)
            );

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('attendance_permissions')->insertGetId($payload);
            $record = DB::table('attendance_permissions')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានដាក់ពាក្យសុំច្បាប់ / អវត្តមានដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id, 'status' => 'pending', 'approved_by' => null], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('AttendancePermissionController@store failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការដាក់ពាក្យសុំច្បាប់ / អវត្តមាន',
            ], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status'      => ['required', 'string', 'in:approved,rejected,pending'],
            'reason'      => ['nullable', 'string', 'max:255'],
            'approved_by' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            if (!Schema::hasTable('attendance_permissions')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង attendance_permissions នៅក្នុង database',
                ], 422);
            }

            $existing = DB::table('attendance_permissions')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញពាក្យសុំច្បាប់'], 404);
            }

            $cols = Schema::getColumnListing('attendance_permissions');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table('attendance_permissions')->where('id', $id)->update($payload);
            $updated = DB::table('attendance_permissions')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពស្ថានភាពច្បាប់ / វត្តមានដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('AttendancePermissionController@update failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពស្ថានភាពច្បាប់',
            ], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            if (!Schema::hasTable('attendance_permissions')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង attendance_permissions នៅក្នុង database',
                ], 422);
            }

            $deleted = DB::table('attendance_permissions')->where('id', $id)->delete();
            if ($deleted === 0) {
                return response()->json(['message' => 'រកមិនឃើញពាក្យសុំច្បាប់'], 404);
            }

            return response()->json(['message' => 'បានលុបពាក្យសុំច្បាប់ / អវត្តមានដោយជោគជ័យ']);
        } catch (\Throwable $e) {
            Log::error('AttendancePermissionController@destroy failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការលុបពាក្យសុំច្បាប់',
            ], 500);
        }
    }
}