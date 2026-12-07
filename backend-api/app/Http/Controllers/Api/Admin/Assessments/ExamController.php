<?php

namespace App\Http\Controllers\Api\Admin\Assessments;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class ExamController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $exams = Schema::hasTable('exams')
                ? DB::table('exams')->orderByDesc('start_date')->orderByDesc('id')->get()
                : collect();

            $schedules = Schema::hasTable('exam_schedules')
                ? DB::table('exam_schedules')->orderBy('date')->orderBy('time')->get()
                : collect();

            return response()->json([
                'exams'         => $exams,
                'exam_schedule' => $schedules,
            ]);
        } catch (\Throwable $e) {
            Log::error('ExamController@index failed: ' . $e->getMessage());

            return response()->json([
                'exams'         => [],
                'exam_schedule' => [],
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'         => ['required', 'string', 'max:255'],
            'academic_year' => ['required', 'string', 'max:50'],
            'start_date'    => ['required', 'date'],
            'end_date'      => ['required', 'date', 'after_or_equal:start_date'],
            'status'        => ['nullable', 'string', 'in:scheduled,upcoming,planned,completed,cancelled'],
        ]);

        try {
            $cols = Schema::getColumnListing('exams');
            $payload = array_intersect_key(
                array_merge(['status' => 'planned'], $validated),
                array_flip($cols)
            );

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('exams')->insertGetId($payload);
            $exam = DB::table('exams')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានបង្កើតសម័យប្រឡងថ្មីដោយជោគជ័យ',
                'data'    => $exam ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('ExamController@store failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការបង្កើតសម័យប្រឡង',
            ], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        $exam = DB::table('exams')->where('id', $id)->first();
        if (!$exam) {
            return response()->json(['message' => 'រកមិនឃើញសម័យប្រឡង'], 404);
        }

        return response()->json($exam);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title'         => ['sometimes', 'string', 'max:255'],
            'academic_year' => ['sometimes', 'string', 'max:50'],
            'start_date'    => ['sometimes', 'date'],
            'end_date'      => ['sometimes', 'date'],
            'status'        => ['nullable', 'string', 'in:scheduled,upcoming,planned,completed,cancelled'],
        ]);

        try {
            $existing = DB::table('exams')->where('id', $id)->first();
            if (!$existing) {
                return response()->json(['message' => 'រកមិនឃើញសម័យប្រឡង'], 404);
            }

            $cols = Schema::getColumnListing('exams');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            DB::table('exams')->where('id', $id)->update($payload);
            $updated = DB::table('exams')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានធ្វើបច្ចុប្បន្នភាពសម័យប្រឡងដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            Log::error('ExamController@update failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពសម័យប្រឡង',
            ], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $deleted = DB::table('exams')->where('id', $id)->delete();
            if ($deleted === 0) {
                return response()->json(['message' => 'រកមិនឃើញសម័យប្រឡង'], 404);
            }

            return response()->json(['message' => 'បានលុបសម័យប្រឡងដោយជោគជ័យ']);
        } catch (\Throwable $e) {
            Log::error('ExamController@destroy failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការលុបសម័យប្រឡង',
            ], 500);
        }
    }

    public function schedules(Request $request): JsonResponse
    {
        try {
            $query = DB::table('exam_schedules');

            if ($request->filled('exam_id')) {
                $query->where('exam_id', $request->input('exam_id'));
            }

            $schedules = $query->orderBy('date')->orderBy('time')->get();

            return response()->json([
                'schedules' => $schedules,
                'timetable' => $schedules,
            ]);
        } catch (\Throwable $e) {
            Log::error('ExamController@schedules failed: ' . $e->getMessage());

            return response()->json([
                'schedules' => [],
                'timetable' => [],
            ], 500);
        }
    }

    public function storeSchedule(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'exam_id'  => ['nullable', 'integer'],
            'date'     => ['required', 'date'],
            'time'     => ['required', 'string', 'max:100'],
            'subject'  => ['required', 'string', 'max:255'],
            'grade'    => ['required', 'string', 'max:50'],
            'duration' => ['nullable', 'string', 'max:50'],
            'rooms'    => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $cols = Schema::getColumnListing('exam_schedules');
            $payload = array_intersect_key($validated, array_flip($cols));

            if (in_array('created_at', $cols, true)) {
                $payload['created_at'] = now();
            }
            if (in_array('updated_at', $cols, true)) {
                $payload['updated_at'] = now();
            }

            $id = DB::table('exam_schedules')->insertGetId($payload);
            $record = DB::table('exam_schedules')->where('id', $id)->first();

            return response()->json([
                'message' => 'បានបន្ថែមកាលបរិច្ឆេទប្រឡងដោយជោគជ័យ',
                'data'    => $record ?? array_merge(['id' => $id], $validated),
            ], 201);
        } catch (\Throwable $e) {
            Log::error('ExamController@storeSchedule failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការបន្ថែមកាលបរិច្ឆេទប្រឡង',
            ], 500);
        }
    }
}