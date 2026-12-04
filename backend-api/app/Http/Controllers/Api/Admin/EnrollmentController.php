<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Student Enrollment / Registration management.
 * Records are linked to an existing student (or created as a pre-registration
 * before the student record exists) followed by classroom assignment.
 */
class EnrollmentController extends Controller
{
    protected function ensureTableExists(): void
    {
        try {
            DB::statement("CREATE TABLE IF NOT EXISTS enrollments (
                id SERIAL PRIMARY KEY,
                student_id BIGINT NULL,
                classroom_id BIGINT NULL,
                student_code VARCHAR(255) NULL,
                student_name VARCHAR(255) NULL,
                student_name_en VARCHAR(255) NULL,
                gender VARCHAR(50) NULL,
                dob DATE NULL,
                parent_name VARCHAR(255) NULL,
                parent_phone VARCHAR(50) NULL,
                address VARCHAR(255) NULL,
                previous_school VARCHAR(255) NULL,
                grade_level INT NULL,
                stream VARCHAR(50) NULL,
                academic_year VARCHAR(50) NULL,
                enrollment_date DATE NULL,
                status VARCHAR(50) DEFAULT 'pending',
                documents JSON NULL,
                remark TEXT NULL,
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL
            )");
        } catch (\Throwable $e) {}
    }

    protected function baseQuery()
    {
        return DB::table('enrollments as e')
            ->leftJoin('students as s', 's.id', '=', 'e.student_id')
            ->leftJoin('classrooms as c', 'c.id', '=', 'e.classroom_id')
            ->select(
                'e.*',
                'c.name as classroom_name',
                'c.grade_level as classroom_grade_level',
                'c.stream as classroom_stream',
                's.full_name_km as student_full_name_km',
                's.full_name_en as student_full_name_en',
                's.student_code as student_saved_code'
            );
    }

    protected function decodeRow($row)
    {
        if ($row && isset($row->documents) && is_string($row->documents)) {
            $decoded = json_decode($row->documents, true);
            $row->documents = is_array($decoded) ? $decoded : [];
        }
        if ($row && !isset($row->documents)) {
            $row->documents = [];
        }
        return $row;
    }

    protected function seedFromStudents(): void
    {
        try {
            if (!Schema::hasTable('students') || DB::table('enrollments')->count() > 0) {
                return;
            }

            $students = DB::table('students')
                ->leftJoin('classrooms as c', 'c.id', '=', 'students.classroom_id')
                ->select(
                    'students.*',
                    'c.name as classroom_name',
                    'c.grade_level as classroom_grade_level',
                    'c.stream as classroom_stream'
                )
                ->limit(1000)
                ->get();

            $rows = [];
            foreach ($students as $s) {
                $rows[] = [
                    'student_id'      => $s->id,
                    'classroom_id'    => $s->classroom_id ?? null,
                    'student_code'    => $s->student_code ?? null,
                    'student_name'    => $s->full_name_km ?? null,
                    'student_name_en' => $s->full_name_en ?? null,
                    'gender'          => $s->gender ?? null,
                    'dob'             => $s->dob ?? null,
                    'parent_name'     => $s->father_name ?? ($s->mother_name ?? null),
                    'parent_phone'    => $s->parent_phone ?? null,
                    'address'         => $s->current_address ?? null,
                    'previous_school' => $s->lower_secondary_type ?? null,
                    'grade_level'     => $s->classroom_grade_level ?? null,
                    'stream'          => $s->stream ?? ($s->classroom_stream ?? null),
                    'academic_year'   => null,
                    'enrollment_date' => $s->created_at ? substr((string) $s->created_at, 0, 10) : null,
                    'status'          => 'approved',
                    'documents'       => json_encode([
                        'birth_certificate' => true,
                        'family_book'       => true,
                        'photo'             => true,
                        'transcript'        => true,
                    ]),
                    'created_at'      => $s->created_at ?? now(),
                    'updated_at'      => now(),
                ];
            }

            foreach (array_chunk($rows, 200) as $chunk) {
                DB::table('enrollments')->insert($chunk);
            }
        } catch (\Throwable $e) {}
    }

    public function index(Request $request): JsonResponse
    {
        $this->ensureTableExists();
        $this->seedFromStudents();

        $query = $this->baseQuery();

        if ($request->filled('search')) {
            $search = '%' . $request->input('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('e.student_name', 'like', $search)
                    ->orWhere('e.student_name_en', 'like', $search)
                    ->orWhere('e.student_code', 'like', $search)
                    ->orWhere('e.parent_name', 'like', $search)
                    ->orWhere('e.parent_phone', 'like', $search)
                    ->orWhere('e.previous_school', 'like', $search);
            });
        }

        if ($request->filled('classroom_id')) {
            $query->where('e.classroom_id', $request->input('classroom_id'));
        }
        if ($request->filled('grade_level')) {
            $query->where('e.grade_level', $request->input('grade_level'));
        }
        if ($request->filled('gender')) {
            $gender = strtoupper((string) $request->input('gender'));
            $values = in_array($gender, ['M', 'MALE']) ? ['m', 'male'] : ['f', 'female'];
            $query->whereIn(DB::raw("LOWER(COALESCE(e.gender, ''))"), $values);
        }
        if ($request->filled('stream')) {
            $query->where('e.stream', $request->input('stream'));
        }
        if ($request->filled('status')) {
            $query->where('e.status', $request->input('status'));
        }
        if ($request->filled('academic_year')) {
            $query->where('e.academic_year', $request->input('academic_year'));
        }

        $rows = $query->orderBy('e.id', 'desc')->get()->map(fn ($row) => $this->decodeRow($row));

        return response()->json([
            'total' => $rows->count(),
            'data'  => $rows,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureTableExists();

        $validated = $request->validate([
            'student_id'      => 'nullable|integer',
            'classroom_id'    => 'nullable|integer',
            'student_code'    => 'nullable|string|max:255',
            'student_name'    => 'required|string|max:255',
            'student_name_en' => 'nullable|string|max:255',
            'gender'          => 'nullable|string|max:50',
            'dob'             => 'nullable|date',
            'parent_name'     => 'nullable|string|max:255',
            'parent_phone'    => 'nullable|string|max:50',
            'address'         => 'nullable|string|max:255',
            'previous_school' => 'nullable|string|max:255',
            'grade_level'     => 'nullable|integer',
            'stream'          => 'nullable|string|max:50',
            'academic_year'   => 'nullable|string|max:50',
            'enrollment_date' => 'nullable|date',
            'status'          => 'nullable|string|max:50',
            'documents'       => 'nullable',
            'remark'          => 'nullable|string',
        ]);

        $validated['student_id'] = !empty($validated['student_id']) ? $validated['student_id'] : null;
        $validated['classroom_id'] = !empty($validated['classroom_id']) ? $validated['classroom_id'] : null;
        $validated['status'] = $validated['status'] ?? 'pending';
        $validated['enrollment_date'] = $validated['enrollment_date'] ?? now()->toDateString();

        if (!empty($validated['classroom_id'])) {
            $classroom = DB::table('classrooms')->where('id', $validated['classroom_id'])->first();
            if ($classroom) {
                $validated['grade_level'] = $validated['grade_level'] ?? ($classroom->grade_level ?? null);
                $validated['stream'] = $validated['stream'] ?? ($classroom->stream ?? null);
            }
        }

        $documents = $validated['documents'] ?? null;
        if (is_array($documents)) {
            $validated['documents'] = json_encode($documents);
        }
        $validated['created_at'] = now();
        $validated['updated_at'] = now();

        $id = DB::table('enrollments')->insertGetId($validated);

        $row = $this->decodeRow($this->baseQuery()->where('e.id', $id)->first());

        return response()->json([
            'message' => 'បានបង្កើតការចុះឈ្មោះចូលរៀនដោយជោគជ័យ',
            'data'    => $row,
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $this->ensureTableExists();
        $row = $this->decodeRow($this->baseQuery()->where('e.id', $id)->first());

        if (!$row) {
            return response()->json(['message' => 'រកមិនឃើញការចុះឈ្មោះ'], 404);
        }

        return response()->json($row);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $this->ensureTableExists();

        $validated = $request->validate([
            'classroom_id'    => 'nullable|integer',
            'student_code'    => 'nullable|string|max:255',
            'student_name'    => 'sometimes|string|max:255',
            'student_name_en' => 'nullable|string|max:255',
            'gender'          => 'nullable|string|max:50',
            'dob'             => 'nullable|date',
            'parent_name'     => 'nullable|string|max:255',
            'parent_phone'    => 'nullable|string|max:50',
            'address'         => 'nullable|string|max:255',
            'previous_school' => 'nullable|string|max:255',
            'grade_level'     => 'nullable|integer',
            'stream'          => 'nullable|string|max:50',
            'academic_year'   => 'nullable|string|max:50',
            'enrollment_date' => 'nullable|date',
            'status'          => 'nullable|string|max:50',
            'documents'       => 'nullable',
            'remark'          => 'nullable|string',
            'student_id'      => 'nullable|integer',
        ]);

        if (array_key_exists('classroom_id', $validated) && empty($validated['classroom_id'])) {
            $validated['classroom_id'] = null;
        }
        if (array_key_exists('student_id', $validated) && empty($validated['student_id'])) {
            $validated['student_id'] = null;
        }
        if (array_key_exists('documents', $validated) && is_array($validated['documents'])) {
            $validated['documents'] = json_encode($validated['documents']);
        }

        if (!empty($validated['classroom_id'])) {
            $classroom = DB::table('classrooms')->where('id', $validated['classroom_id'])->first();
            if ($classroom) {
                $validated['grade_level'] = $validated['grade_level'] ?? ($classroom->grade_level ?? null);
                $validated['stream'] = $validated['stream'] ?? ($classroom->stream ?? null);
            }
        }

        $validated['updated_at'] = now();
        DB::table('enrollments')->where('id', $id)->update($validated);

        $row = $this->decodeRow($this->baseQuery()->where('e.id', $id)->first());

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពការចុះឈ្មោះដោយជោគជ័យ',
            'data'    => $row,
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $this->ensureTableExists();
        DB::table('enrollments')->where('id', $id)->delete();

        return response()->json(['message' => 'បានលុបការចុះឈ្មោះដោយជោគជ័យ']);
    }

    /**
     * Approve an enrollment: assign the classroom onto the linked student record,
     * or create the student record when the enrollment was a pre-registration.
     */
    public function approve(Request $request, $id): JsonResponse
    {
        $this->ensureTableExists();

        $enrollment = DB::table('enrollments')->where('id', $id)->first();
        if (!$enrollment) {
            return response()->json(['message' => 'រកមិនឃើញការចុះឈ្មោះ'], 404);
        }

        $classroomId = $request->input('classroom_id', $enrollment->classroom_id);
        $studentId = $enrollment->student_id;

        try {
            if (empty($studentId)) {
                if (!Schema::hasTable('students')) {
                    throw new \RuntimeException('students table missing');
                }

                $code = $enrollment->student_code;
                if (empty($code)) {
                    $code = 'STU' . strtoupper(substr(uniqid(), -6));
                }

                $payload = [
                    'student_code'    => $code,
                    'full_name_km'    => $enrollment->student_name,
                    'full_name_en'    => $enrollment->student_name_en,
                    'gender'          => $enrollment->gender,
                    'dob'             => $enrollment->dob ?: null,
                    'father_name'     => $enrollment->parent_name,
                    'parent_phone'    => $enrollment->parent_phone,
                    'current_address' => $enrollment->address,
                    'lower_secondary_type' => $enrollment->previous_school,
                    'classroom_id'    => $classroomId ?: null,
                    'stream'          => $enrollment->stream ?: 'none',
                    'status'          => 'active',
                    'created_at'      => now(),
                    'updated_at'      => now(),
                ];

                $cols = Schema::getColumnListing('students');
                $payload = array_intersect_key($payload, array_flip($cols));
                $studentId = DB::table('students')->insertGetId($payload);
            } elseif (!empty($classroomId)) {
                DB::table('students')->where('id', $studentId)->update([
                    'classroom_id' => $classroomId,
                    'status'       => 'active',
                    'updated_at'   => now(),
                ]);
            }

            DB::table('enrollments')->where('id', $id)->update([
                'student_id'   => $studentId,
                'classroom_id' => $classroomId ?: null,
                'status'       => 'approved',
                'updated_at'   => now(),
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'មិនអាចអនុម័តការចុះឈ្មោះបានទេ: ' . $e->getMessage(),
            ], 422);
        }

        $row = $this->decodeRow($this->baseQuery()->where('e.id', $id)->first());

        return response()->json([
            'message' => 'បានអនុម័តការចុះឈ្មោះចូលរៀនដោយជោគជ័យ',
            'data'    => $row,
        ]);
    }
}
