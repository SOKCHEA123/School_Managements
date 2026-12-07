<?php

namespace App\Http\Controllers\Api\Admin\People;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Teacher;
use App\Services\People\TeacherAccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TeacherController extends Controller
{
    public function __construct(
        private readonly TeacherAccountService $accountService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $cols = Schema::getColumnListing('teachers');
        $query = Teacher::query();

        $query->with(
            in_array('user_id', $cols, true)
                ? ['homeroomClassroom', 'user:id,name,email']
                : ['homeroomClassroom']
        );

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search, $cols) {
                foreach (['teacher_code', 'full_name_km', 'full_name_en', 'name', 'phone'] as $column) {
                    if (in_array($column, $cols, true)) {
                        $q->orWhere($column, 'like', "%{$search}%");
                    }
                }
            });
        }

        $teachers = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'total' => $teachers->count(),
            'data'  => $teachers,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'teacher_code' => 'nullable|string|max:50',
            'full_name_km' => 'required|string|max:255',
            'full_name_en' => 'nullable|string|max:255',
            'gender'       => 'required|string',
            'phone'        => 'nullable|string|max:30',
            'email'        => 'nullable|email',
            'password'     => 'nullable|string|min:6',
            'classroom_id' => 'nullable',
        ]);

        $teacherCode = $validated['teacher_code'] ?? ('TCH' . strtoupper(substr(uniqid(), -5)));
        $cols = Schema::getColumnListing('teachers');

        if (in_array('teacher_code', $cols, true)) {
            try {
                if (Teacher::where('teacher_code', $teacherCode)->exists()) {
                    return response()->json([
                        'message' => 'អត្តលេខគ្រូនេះមានរួចហើយ (Teacher code already exists)',
                        'errors'  => ['teacher_code' => ['អត្តលេខគ្រូនេះមានរួចហើយ']],
                    ], 422);
                }
            } catch (\Throwable $e) {
            }
        }

        $gender = $this->normalizeGender($validated['gender'] ?? 'M');

        return DB::transaction(function () use ($validated, $teacherCode, $gender, $cols, $request) {
            $user = $this->accountService->resolveOrCreateUser(
                $teacherCode,
                (string) $validated['full_name_km'],
                $validated['email'] ?? null,
                $request->input('password')
            );

            $teacherData = [
                'user_id'      => $user->id,
                'teacher_code' => $teacherCode,
                'full_name_km' => $validated['full_name_km'],
                'full_name_en' => $validated['full_name_en'] ?? null,
                'name'         => $validated['full_name_km'],
                'gender'       => $gender,
                'phone'        => $validated['phone'] ?? null,
            ];

            $teacher = Teacher::create(array_intersect_key($teacherData, array_flip($cols)));

            if (!empty($validated['classroom_id'])) {
                $this->accountService->syncHomeroomClassroom($teacher->id, $validated['classroom_id']);
            }

            try {
                $teacher->loadMissing('homeroomClassroom');
            } catch (\Throwable $e) {
            }

            return response()->json([
                'message' => 'បានបន្ថែមគ្រូបង្រៀនដោយជោគជ័យ',
                'data'    => $teacher,
            ], 201);
        });
    }

    public function show(int $id): JsonResponse
    {
        $teacher = Teacher::with(['homeroomClassroom', 'user'])->findOrFail($id);

        return response()->json($teacher);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $teacher = Teacher::findOrFail($id);
        $cols = Schema::getColumnListing('teachers');

        $validated = $request->validate([
            'teacher_code' => 'nullable|string|max:50',
            'full_name_km' => 'required|string|max:255',
            'full_name_en' => 'nullable|string|max:255',
            'gender'       => 'required|string',
            'phone'        => 'nullable|string|max:30',
            'classroom_id' => 'nullable',
        ]);

        if (!empty($validated['teacher_code']) && in_array('teacher_code', $cols, true)) {
            try {
                if (Teacher::where('teacher_code', $validated['teacher_code'])->where('id', '!=', $teacher->id)->exists()) {
                    return response()->json([
                        'message' => 'អត្តលេខគ្រូនេះមានរួចហើយ (Teacher code already exists)',
                        'errors'  => ['teacher_code' => ['អត្តលេខគ្រូនេះមានរួចហើយ']],
                    ], 422);
                }
            } catch (\Throwable $e) {
            }
        }

        $gender = $this->normalizeGender($validated['gender'] ?? 'M');

        $updateData = array_intersect_key([
            'teacher_code' => $validated['teacher_code'] ?? $teacher->teacher_code,
            'full_name_km' => $validated['full_name_km'],
            'full_name_en' => $validated['full_name_en'] ?? null,
            'name'         => $validated['full_name_km'],
            'gender'       => $gender,
            'phone'        => $validated['phone'] ?? null,
        ], array_flip($cols));

        $teacher->update($updateData);

        if (array_key_exists('classroom_id', $validated)) {
            $this->accountService->syncHomeroomClassroom($teacher->id, $validated['classroom_id']);
        }

        return response()->json([
            'message' => 'បានកែប្រែព័ត៌មានគ្រូបង្រៀនដោយជោគជ័យ',
            'data'    => $teacher->fresh(['homeroomClassroom', 'user']),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $teacher = Teacher::findOrFail($id);
        $this->accountService->clearHomeroomClassroom($teacher);
        $teacher->delete();

        return response()->json([
            'message' => 'បានលុបទិន្នន័យគ្រូបង្រៀនដោយជោគជ័យ',
        ]);
    }

    public function assignHomeroom(Request $request, int $id): JsonResponse
    {
        $teacher = Teacher::findOrFail($id);

        $request->validate([
            'classroom_id' => 'required|exists:classrooms,id',
        ]);

        $classroom = Classroom::findOrFail($request->input('classroom_id'));
        $this->accountService->syncHomeroomClassroom($teacher->id, $classroom->id);

        return response()->json([
            'message' => "បានចាត់តាំងលោកគ្រូ/អ្នកគ្រូ {$teacher->full_name_km} ជាគ្រូបន្ទុកថ្នាក់ {$classroom->name} ដោយជោគជ័យ",
            'data'    => $classroom->fresh('homeroomTeacher'),
        ]);
    }

    private function normalizeGender(string $gender): string
    {
        return in_array(strtoupper(trim($gender)), ['M', 'MALE', 'ប្រុស'], true) ? 'male' : 'female';
    }
}