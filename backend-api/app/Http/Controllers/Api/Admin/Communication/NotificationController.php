<?php

namespace App\Http\Controllers\Api\Admin\Communication;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class NotificationController extends Controller
{
    public function notifications(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('notifications')) {
                return response()->json(['data' => []]);
            }

            $query = DB::table('notifications');
            if ($request->filled('unread_only') && filter_var($request->input('unread_only'), FILTER_VALIDATE_BOOLEAN)) {
                if (Schema::hasColumn('notifications', 'is_read')) {
                    $query->where('is_read', false);
                } elseif (Schema::hasColumn('notifications', 'read_at')) {
                    $query->whereNull('read_at');
                }
            }

            $rows = $query->orderByDesc('id')->get();

            return response()->json([
                'data' => $rows,
            ]);
        } catch (\Throwable $e) {
            Log::error('NotificationController@notifications failed: ' . $e->getMessage());

            return response()->json([
                'data'    => [],
                'message' => 'Failed to load notifications.',
            ], 500);
        }
    }

    public function storeNotification(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'   => ['required', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'type'    => ['nullable', 'string', 'max:50'],
            'user_id' => ['nullable', 'integer'],
        ]);

        try {
            if (!Schema::hasTable('notifications')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង notifications នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing('notifications');
            $payload = array_intersect_key(
                array_merge([
                    'type'    => 'info',
                    'is_read' => false,
                ], $validated),
                array_flip($cols)
            );

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('notifications')->insertGetId($payload);
            $record = DB::table('notifications')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានបង្កើតការជូនដំណឹងដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('NotificationController@storeNotification failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការបង្កើតការជូនដំណឹង',
            ], 500);
        }
    }

    public function markNotificationRead(int $id): JsonResponse
    {
        try {
            if (!Schema::hasTable('notifications')) {
                return response()->json(['message' => 'រកមិនឃើញការជូនដំណឹង'], 404);
            }

            $existing = DB::table('notifications')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញការជូនដំណឹង'], 404);
            }

            $cols = Schema::getColumnListing('notifications');
            $update = [];
            if (in_array('is_read', $cols, true)) {
                $update['is_read'] = true;
            }
            if (in_array('read_at', $cols, true)) {
                $update['read_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $update['updated_at'] = now();
            }

            if (!empty($update)) {
                DB::table('notifications')->where('id', $id)->update($update);
            }

            return response()->json([
                'message' => 'បានកំណត់ថាការជូនដំណឹងបានអានរួចហើយ',
            ]);
        } catch (\Throwable $e) {
            Log::error('NotificationController@markNotificationRead failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការកំណត់ស្ថានភាពអាន',
            ], 500);
        }
    }
}