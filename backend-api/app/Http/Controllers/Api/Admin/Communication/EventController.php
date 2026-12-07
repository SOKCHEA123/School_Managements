<?php

namespace App\Http\Controllers\Api\Admin\Communication;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class EventController extends Controller
{
    public function schoolEvents(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('events')) {
                return response()->json(['data' => []]);
            }

            $query = DB::table('events');
            if ($request->filled('start_date')) {
                $query->whereDate('start_date', '>=', $request->input('start_date'));
            }
            if ($request->filled('end_date')) {
                $query->whereDate('end_date', '<=', $request->input('end_date'));
            }

            $events = $query->orderBy('start_date')->orderByDesc('id')->get();

            return response()->json([
                'data' => $events,
            ]);
        } catch (\Throwable $e) {
            Log::error('EventController@schoolEvents failed: ' . $e->getMessage());

            return response()->json([
                'data'    => [],
                'message' => 'Failed to load events.',
            ], 500);
        }
    }

    public function storeEvent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'location'    => ['nullable', 'string', 'max:255'],
            'start_date'  => ['required', 'date'],
            'end_date'    => ['nullable', 'date', 'after_or_equal:start_date'],
            'status'      => ['nullable', 'string', 'max:50'],
        ]);

        try {
            if (!Schema::hasTable('events')) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាង events នៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing('events');
            $payload = array_intersect_key(
                array_merge([
                    'end_date' => $validated['start_date'],
                    'status'   => 'scheduled',
                ], $validated),
                array_flip($cols)
            );

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('events')->insertGetId($payload);
            $record = DB::table('events')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានបង្កើតព្រឹត្តិការណ៍ដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('EventController@storeEvent failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការបង្កើតព្រឹត្តិការណ៍',
            ], 500);
        }
    }

    public function updateEvent(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title'       => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'location'    => ['nullable', 'string', 'max:255'],
            'start_date'  => ['sometimes', 'date'],
            'end_date'    => ['nullable', 'date'],
            'status'      => ['nullable', 'string', 'max:50'],
        ]);

        try {
            if (!Schema::hasTable('events')) {
                return response()->json(['message' => 'រកមិនឃើញព្រឹត្តិការណ៍'], 404);
            }

            $existing = DB::table('events')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញព្រឹត្តិការណ៍'], 404);
            }

            $cols = Schema::getColumnListing('events');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table('events')->where('id', $id)->update($payload);
            $updated = DB::table('events')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពព្រឹត្តិការណ៍ដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('EventController@updateEvent failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពព្រឹត្តិការណ៍',
            ], 500);
        }
    }

    public function destroyEvent(int $id): JsonResponse
    {
        try {
            if (!Schema::hasTable('events')) {
                return response()->json(['message' => 'រកមិនឃើញព្រឹត្តិការណ៍'], 404);
            }

            $deleted = DB::table('events')->where('id', $id)->delete();
            if ($deleted === 0) {
                return response()->json(['message' => 'រកមិនឃើញព្រឹត្តិការណ៍'], 404);
            }

            return response()->json(['message' => 'បានលុបព្រឹត្តិការណ៍ដោយជោគជ័យ']);
        } catch (\Throwable $e) {
            Log::error('EventController@destroyEvent failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការលុបព្រឹត្តិការណ៍',
            ], 500);
        }
    }

    public function academicCalendar(Request $request): JsonResponse
    {
        try {
            $table = Schema::hasTable('academic_calendars') ? 'academic_calendars' : (Schema::hasTable('events') ? 'events' : null);
            if (!$table) {
                return response()->json(['data' => []]);
            }

            $rows = DB::table($table)->orderBy('start_date')->orderByDesc('id')->get();

            return response()->json([
                'data' => $rows,
            ]);
        } catch (\Throwable $e) {
            Log::error('EventController@academicCalendar failed: ' . $e->getMessage());

            return response()->json([
                'data'    => [],
                'message' => 'Failed to load academic calendar.',
            ], 500);
        }
    }

    public function storeCalendarEvent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type'        => ['nullable', 'string', 'max:50'],
            'start_date'  => ['required', 'date'],
            'end_date'    => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        try {
            $table = Schema::hasTable('academic_calendars') ? 'academic_calendars' : (Schema::hasTable('events') ? 'events' : null);
            if (!$table) {
                return response()->json([
                    'message' => 'មិនទាន់មានតារាងសម្រាប់ប្រតិទិនសិក្សានៅក្នុង database',
                ], 422);
            }

            $cols = Schema::getColumnListing($table);
            $payload = array_intersect_key(
                array_merge(['end_date' => $validated['start_date']], $validated),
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
                'message' => 'បានបន្ថែមកម្មវិធីក្នុងប្រតិទិនសិក្សាដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('EventController@storeCalendarEvent failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការបន្ថែមកម្មវិធីក្នុងប្រតិទិនសិក្សា',
            ], 500);
        }
    }

    public function updateCalendarEvent(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title'       => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type'        => ['nullable', 'string', 'max:50'],
            'start_date'  => ['sometimes', 'date'],
            'end_date'    => ['nullable', 'date'],
        ]);

        try {
            $table = Schema::hasTable('academic_calendars') ? 'academic_calendars' : (Schema::hasTable('events') ? 'events' : null);
            if (!$table) {
                return response()->json(['message' => 'រកមិនឃើញកម្មវិធីក្នុងប្រតិទិន'], 404);
            }

            $existing = DB::table($table)->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញកម្មវិធីក្នុងប្រតិទិន'], 404);
            }

            $cols = Schema::getColumnListing($table);
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table($table)->where('id', $id)->update($payload);
            $updated = DB::table($table)->where('id', $id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពកម្មវិធីក្នុងប្រតិទិនដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('EventController@updateCalendarEvent failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពកម្មវិធីក្នុងប្រតិទិន',
            ], 500);
        }
    }

    public function destroyCalendarEvent(int $id): JsonResponse
    {
        try {
            $table = Schema::hasTable('academic_calendars') ? 'academic_calendars' : (Schema::hasTable('events') ? 'events' : null);
            if (!$table) {
                return response()->json(['message' => 'រកមិនឃើញកម្មវិធីក្នុងប្រតិទិន'], 404);
            }

            $deleted = DB::table($table)->where('id', $id)->delete();
            if ($deleted === 0) {
                return response()->json(['message' => 'រកមិនឃើញកម្មវិធីក្នុងប្រតិទិន'], 404);
            }

            return response()->json(['message' => 'បានលុបកម្មវិធីចេញពីប្រតិទិនដោយជោគជ័យ']);
        } catch (\Throwable $e) {
            Log::error('EventController@destroyCalendarEvent failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការលុបកម្មវិធីចេញពីប្រតិទិន',
            ], 500);
        }
    }
}