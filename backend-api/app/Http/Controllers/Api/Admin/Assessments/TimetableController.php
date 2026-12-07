<?php

namespace App\Http\Controllers\Api\Admin\Assessments;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class TimetableController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = DB::table('timetables');

            if ($request->filled('classroom_id')) {
                $query->where('classroom_id', $request->input('classroom_id'));
            }

            if ($request->filled('teacher_id')) {
                $query->where('teacher_id', $request->input('teacher_id'));
            }

            if ($request->filled('day_of_week')) {
                $query->where('day_of_week', $request->input('day_of_week'));
            }

            $records = $query->orderBy('day_of_week')->orderBy('start_time')->get();

            return response()->json([
                'data' => $records,
            ]);
        } catch (\Throwable $e) {
            Log::error('TimetableController@index failed: ' . $e->getMessage());

            return response()->json([
                'data'    => [],
                'message' => 'Failed to load timetables.',
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'classroom_id' => ['required', 'integer', 'exists:classrooms,id'],
            'day_of_week'  => ['required', 'string', 'in:monday,tuesday,wednesday,thursday,friday,saturday,sunday'],
            'start_time'   => ['required', 'string', 'max:50'],
            'end_time'     => ['required', 'string', 'max:50'],
            'period'       => ['nullable', 'string', 'max:50'],
            'subject'      => ['nullable', 'string', 'max:255'],
            'subject_id'   => ['nullable', 'integer', 'exists:subjects,id'],
            'teacher'      => ['nullable', 'string', 'max:255'],
            'teacher_id'   => ['nullable', 'integer', 'exists:teachers,id'],
            'room_number'  => ['nullable', 'string', 'max:50'],
        ]);

        try {
            $cols = Schema::getColumnListing('timetables');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('timetables')->insertGetId($payload);
            $record = DB::table('timetables')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានរក្សាទុកកាលវិភាគដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('TimetableController@store failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការរក្សាទុកកាលវិភាគ៖ ' . $e->getMessage(),
            ], 422);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'classroom_id' => ['sometimes', 'integer'],
            'day_of_week'  => ['sometimes', 'string', 'in:monday,tuesday,wednesday,thursday,friday,saturday,sunday'],
            'start_time'   => ['sometimes', 'string', 'max:50'],
            'end_time'     => ['sometimes', 'string', 'max:50'],
            'period'       => ['nullable', 'string', 'max:50'],
            'subject'      => ['nullable', 'string', 'max:255'],
            'subject_id'   => ['nullable', 'integer'],
            'teacher'      => ['nullable', 'string', 'max:255'],
            'teacher_id'   => ['nullable', 'integer'],
            'room_number'  => ['nullable', 'string', 'max:50'],
        ]);

        try {
            $existing = DB::table('timetables')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញកាលវិភាគ'], 404);
            }

            $cols = Schema::getColumnListing('timetables');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table('timetables')->where('id', $id)->update($payload);
            $updated = DB::table('timetables')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពកាលវិភាគដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('TimetableController@update failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពកាលវិភាគ',
            ], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $deleted = DB::table('timetables')->where('id', $id)->delete();

            if ($deleted === 0) {
                return response()->json(['message' => 'រកមិនឃើញកាលវិភាគ'], 404);
            }

            return response()->json(['message' => 'បានលុបកាលវិភាគដោយជោគជ័យ']);
        } catch (\Throwable $e) {
            Log::error('TimetableController@destroy failed: ' . $e->getMessage());

            return response()->json(['message' => 'បរាជ័យក្នុងការលុបកាលវិភាគ'], 500);
        }
    }

    public function teacherTimetable(Request $request): JsonResponse
    {
        $request->validate([
            'teacher_id' => ['required', 'integer', 'exists:teachers,id'],
        ]);

        try {
            $records = DB::table('timetables')
                ->leftJoin('classrooms', 'timetables.classroom_id', '=', 'classrooms.id')
                ->leftJoin('subjects', 'timetables.subject_id', '=', 'subjects.id')
                ->where('timetables.teacher_id', $request->input('teacher_id'))
                ->orderBy('timetables.day_of_week')
                ->orderBy('timetables.start_time')
                ->select(
                    'timetables.*',
                    'classrooms.name as class',
                    'subjects.name as subject',
                    'timetables.room_number as room'
                )
                ->get();

            return response()->json([
                'teacher_id' => (int) $request->input('teacher_id'),
                'schedule'   => $records,
            ]);
        } catch (\Throwable $e) {
            Log::error('TimetableController@teacherTimetable failed: ' . $e->getMessage());

            return response()->json([
                'teacher_id' => (int) $request->input('teacher_id'),
                'schedule'   => [],
            ], 500);
        }
    }

    public function roomSchedule(Request $request): JsonResponse
    {
        try {
            $query = DB::table('timetables')->whereNotNull('room_number');

            if ($request->filled('room_number')) {
                $query->where('room_number', $request->input('room_number'));
            }

            if ($request->filled('day_of_week')) {
                $query->where('day_of_week', $request->input('day_of_week'));
            }

            $rooms = $query->orderBy('room_number')->orderBy('start_time')->get();

            return response()->json([
                'rooms' => $rooms,
            ]);
        } catch (\Throwable $e) {
            Log::error('TimetableController@roomSchedule failed: ' . $e->getMessage());

            return response()->json([
                'rooms' => [],
            ], 500);
        }
    }
}