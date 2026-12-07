<?php

namespace App\Http\Controllers\Api\Admin\Attendance;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class TeacherAttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $date = $request->input('date', Carbon::today()->toDateString());

        try {
            if (!Schema::hasTable('teacher_attendances')) {
                return response()->json([
                    'date'     => $date,
                    'teachers' => [],
                ]);
            }

            $teachers = DB::table('teacher_attendances')
                ->whereDate('date', $date)
                ->get();

            return response()->json([
                'date'     => $date,
                'teachers' => $teachers,
            ]);
        } catch (\Throwable $e) {
            Log::error('TeacherAttendanceController@index failed: ' . $e->getMessage());

            return response()->json([
                'date'     => $date,
                'teachers' => [],
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'teacher_id' => ['required', 'integer'],
            'status'     => ['required', 'string', 'in:present,permission,absent,late'],
            'date'       => ['required', 'date'],
            'time'       => ['nullable', 'string', 'max:50'],
            'reason'     => ['nullable', 'string', 'max:255'],
        ]);

        try {
            if (!Schema::hasTable('teacher_attendances')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង teacher_attendances នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing('teacher_attendances');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('teacher_attendances')->insertGetId($payload);
            $record = DB::table('teacher_attendances')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានកត់ត្រាវត្តមានគ្រូជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('TeacherAttendanceController@store failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការកត់ត្រាវត្តមានគ្រូ',
            ], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:present,permission,absent,late'],
            'time'   => ['nullable', 'string', 'max:50'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            if (!Schema::hasTable('teacher_attendances')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង teacher_attendances នៅក្នុង database',
                ], 422);
            }

            $existing = DB::table('teacher_attendances')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាវត្តមានគ្រូ'], 404);
            }

            $cols = Schema::getColumnListing('teacher_attendances');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table('teacher_attendances')->where('id', $id)->update($payload);
            $updated = DB::table('teacher_attendances')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពវត្តមានគ្រូដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('TeacherAttendanceController@update failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពវត្តមានគ្រូ',
            ], 500);
        }
    }
}