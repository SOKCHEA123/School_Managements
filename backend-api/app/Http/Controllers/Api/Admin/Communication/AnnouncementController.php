<?php

namespace App\Http\Controllers\Api\Admin\Communication;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class AnnouncementController extends Controller
{
    public function communication(): JsonResponse
    {
        try {
            $announcementsCount = Schema::hasTable('announcements') ? DB::table('announcements')->count() : 0;
            $eventsCount        = Schema::hasTable('events') ? DB::table('events')->count() : 0;
            $notificationsCount = Schema::hasTable('notifications') ? DB::table('notifications')->count() : 0;

            return response()->json([
                'summary' => [
                    'announcements' => $announcementsCount,
                    'events'        => $eventsCount,
                    'notifications' => $notificationsCount,
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('AnnouncementController@communication failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to load communication summary.',
            ], 500);
        }
    }

    public function announcements(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('announcements')) {
                return response()->json(['data' => []]);
            }

            $query = DB::table('announcements');
            if ($request->filled('search')) {$search = '%' . $request->input('search') . '\%';$query->where(function ($q) use ($search) {
                    $q->where('title', 'like',$search)
                        ->orWhere('content', 'like', $search);
                });
            }

            $rows =$query->orderByDesc('id')->get();

            return response()->json([
                'data' => $rows,
            ]);
        } catch (\Throwable $e) {
            Log::error('AnnouncementController@announcements failed: ' . $e->getMessage());

            return response()->json([
                'data'    => [],
                'message' => 'Failed to load announcements.',
            ], 500);
        }
    }

    public function storeAnnouncement(Request $request): JsonResponse
    {
        $validated =$request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'content'     => ['required', 'string'],
            'audience'    => ['nullable', 'string', 'max:100'],
            'status'      => ['nullable', 'string', 'max:50'],
            'published_at'=> ['nullable', 'date'],
        ]);

        try {
            if (!Schema::hasTable('announcements')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង announcements នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing('announcements');$payload = array_intersect_key(
                array_merge([
                    'status'  => 'published',
                    'is_read' => false,
                    'user_id' => $request->user()?->id,
                ], $validated),
                array_flip($cols)
            );

            if (in_array('created_at', $cols, true)) {$payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {$payload['updated_at'] = now();
            }

            $id = DB::table('announcements')->insertGetId($payload);
            $record = DB::table('announcements')->where('id',$id)->first();

            return response()->json([
                'message' => 'បានបង្កើតសេចក្តីជូនដំណឹងដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated), ], 201); } catch (\Throwable$e) {
            Log::error('AnnouncementController@storeAnnouncement failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការបង្កើតសេចក្តីជូនដំណឹង',
            ], 500);
        }
    }

    public function showAnnouncement(int $id): JsonResponse
    {
        if (!Schema::hasTable('announcements')) {
            return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
        }

        $record = DB::table('announcements')->where('id',$id)->first();
        if (!$record) {
            return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
        }

        return response()->json($record);
    }

    public function updateAnnouncement(Request $request, int$id): JsonResponse
    {
        $validated =$request->validate([
            'title'        => ['sometimes', 'string', 'max:255'],
            'content'      => ['sometimes', 'string'],
            'audience'     => ['nullable', 'string', 'max:100'],
            'status'       => ['nullable', 'string', 'max:50'],
            'published_at' => ['nullable', 'date'],
        ]);

        try {
            if (!Schema::hasTable('announcements')) {
                return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
            }

            $existing = DB::table('announcements')->where('id',$id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
            }

            $cols = Schema::getColumnListing('announcements');$payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {$payload['updated_at'] = now();
            }

            DB::table('announcements')->where('id', $id)->update($payload);
            $updated = DB::table('announcements')->where('id',$id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពសេចក្តីជូនដំណឹងដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('AnnouncementController@updateAnnouncement failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពសេចក្តីជូនដំណឹង',
            ], 500);
        }
    }

    public function destroyAnnouncement(int $id): JsonResponse
    {
        try {
            if (!Schema::hasTable('announcements')) {
                return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
            }

            $deleted = DB::table('announcements')->where('id',$id)->delete();
            if ($deleted === 0) {
                return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
            }

            return response()->json(['message' => 'បានលុបសេចក្តីជូនដំណឹងដោយជោគជ័យ']);
        } catch (\Throwable $e) {
            Log::error('AnnouncementController@destroyAnnouncement failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការលុបសេចក្តីជូនដំណឹង',
            ], 500);
        }
    }

    public function markAnnouncementRead(int $id): JsonResponse
    {
        try {
            if (!Schema::hasTable('announcements')) {
                return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
            }

            $existing = DB::table('announcements')->where('id',$id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញសេចក្តីជូនដំណឹង'], 404);
            }

            $cols = Schema::getColumnListing('announcements');$update = [];
            if (in_array('is_read', $cols, true)) {$update['is_read'] = true;
            }
            if (in_array('read_at', $cols, true)) {$update['read_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {$update['updated_at'] = now();
            }

            if (!empty($update)) {
                DB::table('announcements')->where('id', $id)->update($update);
            }

            return response()->json([
                'message' => 'បានកំណត់ថាសេចក្តីជូនដំណឹងបានអានរួចហើយ',
            ]);
        } catch (\Throwable $e) {
            Log::error('AnnouncementController@markAnnouncementRead failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការកំណត់ស្ថានភាពអាន',
            ], 500);
        }
    }
}