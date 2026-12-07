<?php

namespace App\Http\Controllers\Api\Admin\People;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Student;
use App\Services\People\StudentAccountService;
use App\Services\People\StudentPhotoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class StudentController extends Controller
{
    public function __construct(
        private readonly StudentPhotoService $photoService,
        private readonly StudentAccountService $accountService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $cols = Schema::getColumnListing('students');
        $query = Student::query();

        $query->with(in_array('classroom_id', $cols, true) ? ['classroom', 'user'] : ['user']);

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search, $cols) {
                foreach (['student_code', 'full_name_km', 'full_name_en', 'name'] as $column) {
                    if (in_array($column, $cols, true)) {
                        $q->orWhere($column, 'like', "%{$search}%");
                    }
                }
            });
        }

        if ($request->filled('classroom_id') && in_array('classroom_id', $cols, true)) {
            $query->where('classroom_id', $request->input('classroom_id'));
        }

        if ($request->filled('gender') && in_array('gender', $cols, true)) {
            $gender = strtolower(trim((string) $request->input('gender')));
            if (in_array($gender, ['m', 'male'], true)) {
                $query->whereRaw("LOWER(gender) IN ('m', 'male')");
            } elseif (in_array($gender, ['f', 'female'], true)) {
                $query->whereRaw("LOWER(gender) IN ('f', 'female')");
            }
        }

        if ($request->filled('grade_level') && in_array('classroom_id', $cols, true)) {
            $gradeLevel = filter_var($request->input('grade_level'), FILTER_VALIDATE_INT);
            if ($gradeLevel !== false && $gradeLevel >= 7 && $gradeLevel <= 12) {
                $query->whereHas('classroom', fn ($classroomQuery) =>
                    $classroomQuery->where('grade_level', $gradeLevel)
                );
            }
        }

        if ($request->filled('stream') && in_array('stream', $cols, true)) {
            $stream = strtolower(trim((string) $request->input('stream')));
            $streamValues = match ($stream) {
                'social', 'social_science', 'social-science' => ['social', 'social_science', 'social-science'],
                'science' => ['science'],
                'general', 'diploma', 'none' => ['none'],
                default => [$stream],
            };
            $studentStreamColumn = DB::raw("LOWER(COALESCE(stream::text, 'none'))");
            $query->where(function ($streamQuery) use ($streamValues, $studentStreamColumn) {
                $streamQuery->whereIn($studentStreamColumn, $streamValues)
                    ->orWhere(function ($legacyQuery) use ($streamValues) {
                        $legacyQuery->whereIn(
                            DB::raw("LOWER(COALESCE(stream::text, 'none'))"),
                            ['none', '']
                        )->whereHas('classroom', fn ($classroomQuery) => $classroomQuery->whereIn(
                            DB::raw("LOWER(COALESCE(stream::text, 'none'))"),
                            $streamValues
                        ));
                    });
            });
        }

        $students = in_array('order_number', $cols, true)
            ? $query->orderByRaw('COALESCE(order_number, 999999) ASC, id ASC')->get()
            : $query->orderBy('id', 'desc')->get();

        return response()->json([
            'total' => $students->count(),
            'data'  => $students,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $cols = Schema::getColumnListing('students');
        $validated = $request->validate($this->validationRules());

        $studentCode = $request->filled('student_code')
            ? trim((string) $request->input('student_code'))
            : 'STU' . strtoupper(substr(uniqid(), -5));

        if (in_array('student_code', $cols, true)) {
            try {
                if (Student::where('student_code', $studentCode)->exists()) {
                    return response()->json([
                        'message' => 'អត្តលេខសិស្សនេះមានរួចហើយ (Student code already exists)',
                        'errors'  => ['student_code' => ['អត្តលេខសិស្សនេះមានរួចហើយ']],
                    ], 422);
                }
            } catch (\Throwable $e) {
            }
        }

        $validated['student_code'] = $studentCode;

        if ($photo = $this->photoService->store($request)) {
            $validated['photo'] = $photo;
        }

        $validated['gender'] = $this->normalizeGender((string) ($validated['gender'] ?? 'M'));
        $validated['classroom_id'] = $this->resolveClassroomId($validated['classroom_id'] ?? null);
        $validated['dob'] = empty($validated['dob']) ? null : $validated['dob'];

        $account = $this->accountService->syncForCreate(
            $request,
            $studentCode,
            (string) ($validated['full_name_km'] ?? '')
        );
        $validated['user_id'] = $account['user_id'];

        $insertData = array_intersect_key($validated, array_flip($cols));
        if (in_array('name', $cols, true) && !in_array('full_name_km', $cols, true)) {
            $insertData['name'] = $validated['full_name_km'];
        }

        $student = Student::create($insertData);

        try {
            if ($student->classroom_id) {
                $student->loadMissing('classroom');
            }
        } catch (\Throwable $e) {
        }

        return response()->json([
            'message' => 'បានបង្កើតទិន្នន័យសិស្សដោយជោគជ័យ',
            'data'    => $student,
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $student = Student::with(['classroom', 'grades.subject', 'attendances'])->findOrFail($id);

        return response()->json($student);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $student = Student::findOrFail($id);
        $cols = Schema::getColumnListing('students');

        $rules = $this->validationRules();
        if (in_array('student_code', $cols, true)) {
            $rules['student_code'] = "required|string|unique:students,student_code,{$student->id}";
        }

        $validated = $request->validate($rules);

        if ($photo = $this->photoService->store($request, $student->photo)) {
            $validated['photo'] = $photo;
        }

        $studentCode = (string) ($validated['student_code'] ?? $student->student_code);
        $account = $this->accountService->syncForUpdate(
            $request,
            $student,
            $studentCode,
            (string) $validated['full_name_km']
        );

        if ($account['error'] !== null) {
            return response()->json([
                'message' => $account['error'],
                'errors'  => ['email' => [$account['error']]],
            ], 422);
        }

        $validated['user_id'] = $account['user_id'];
        $validated['gender'] = $this->normalizeGender((string) ($validated['gender'] ?? 'M'));
        $validated['classroom_id'] = $this->resolveClassroomId($validated['classroom_id'] ?? null);
        $validated['dob'] = empty($validated['dob']) ? null : $validated['dob'];

        $updateData = array_intersect_key($validated, array_flip($cols));
        if (in_array('name', $cols, true) && !in_array('full_name_km', $cols, true)) {
            $updateData['name'] = $validated['full_name_km'];
        }

        $student->update($updateData);

        return response()->json([
            'message' => 'បានកែប្រែទិន្នន័យសិស្សដោយជោគជ័យ',
            'data'    => $student->load(['classroom', 'user']),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $student = Student::findOrFail($id);
        $this->photoService->delete($student->photo);
        $student->delete();

        return response()->json([
            'message' => 'បានលុបទិន្នន័យសិស្សដោយជោគជ័យ',
        ]);
    }

    private function validationRules(): array
    {
        return [
            'order_number'         => 'nullable|integer',
            'full_name_km'         => 'required|string|max:255',
            'full_name_en'         => 'nullable|string|max:255',
            'gender'               => 'required|string',
            'dob'                  => 'nullable',
            'classroom_id'         => 'nullable',
            'stream'               => 'nullable|string',
            'parent_phone'         => 'nullable|string',
            'father_name'          => 'nullable|string|max:255',
            'father_occupation'    => 'nullable|string|max:255',
            'mother_name'          => 'nullable|string|max:255',
            'mother_occupation'    => 'nullable|string|max:255',
            'current_address'      => 'nullable|string|max:255',
            'lower_secondary_type' => 'nullable|string|max:255',
            'room_number'          => 'nullable|string|max:100',
            'desk_number'          => 'nullable|string|max:100',
            'remarks'              => 'nullable|string',
            'status'               => 'nullable|string',
            'email'                => 'nullable|string|max:255',
            'password'             => 'nullable|string|min:4',
            'photo'                => 'nullable|image|max:5120',
        ];
    }

    private function normalizeGender(string $gender): string
    {
        return in_array(strtoupper($gender), ['M', 'MALE', 'ប្រុស'], true) ? 'male' : 'female';
    }

    private function resolveClassroomId(mixed $classroomId): ?int
    {
        if ($classroomId === null || $classroomId === '') {
            return null;
        }

        try {
            if (is_numeric($classroomId)) {
                $byId = Classroom::find((int) $classroomId);
                if ($byId) {
                    return (int) $byId->id;
                }
            }

            $byName = Classroom::where('name', (string) $classroomId)->first();
            if ($byName) {
                return (int) $byName->id;
            }

            $firstClass = Classroom::first();

            return $firstClass ? (int) $firstClass->id : null;
        } catch (\Throwable $e) {
            return null;
        }
    }
}