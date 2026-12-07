<?php

namespace App\Http\Controllers\Api\Admin\Services;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class EnrollmentController extends Controller
{
    public function index(Request $request)
    {
        $query = DB::table('enrollments')
            ->leftJoin('classrooms', 'enrollments.classroom_id', '=', 'classrooms.id');

        if (Schema::hasTable('students')) {
            $query->leftJoin('students', function ($join) {
                $join->on('enrollments.student_code', '=', 'students.student_code');
                if (Schema::hasColumn('students', 'enrollment_id')) {
                    $join->orOn('enrollments.id', '=', 'students.enrollment_id');
                }
            });

            $selects = [
                'enrollments.*',
                'classrooms.name as classroom_name',
                'students.id as student_record_id',
            ];

            if (Schema::hasColumn('students', 'father_name')) {
                $selects[] = 'students.father_name as student_father_name';
            }

            $query->select($selects);
        } else {
            $query->select(
                'enrollments.*',
                'classrooms.name as classroom_name'
            );
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('enrollments.status', $request->input('status'));
        }

        if ($request->filled('classroom_id') && is_numeric($request->input('classroom_id'))) {
            $query->where('enrollments.classroom_id', (int) $request->input('classroom_id'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('enrollments.student_code', 'ILIKE', "%{$search}%")
                    ->orWhere('enrollments.student_name', 'ILIKE', "%{$search}%")
                    ->orWhere('enrollments.student_name_en', 'ILIKE', "%{$search}%")
                    ->orWhere('enrollments.parent_phone', 'ILIKE', "%{$search}%");
            });
        }

        $items = $query->orderByDesc('enrollments.id')->get();

        $summary = [
            'total'    => DB::table('enrollments')->count(),
            'pending'  => DB::table('enrollments')->where('status', 'pending')->count(),
            'approved' => DB::table('enrollments')->where('status', 'approved')->count(),
            'rejected' => DB::table('enrollments')->where('status', 'rejected')->count(),
        ];

        return response()->json([
            'data'    => $items,
            'summary' => $summary,
        ]);
    }

    public function show(int $id)
    {
        $enrollment = Enrollment::find($id);
        if (!$enrollment) {
            return response()->json([
                'message' => "Enrollment #{$id} not found.",
            ], 404);
        }

        return response()->json([
            'data' => $enrollment,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'status'          => 'nullable|string|max:50',
            'classroom_id'    => 'nullable',
            'student_code'    => 'nullable|string|max:100',
            'student_name'    => 'required|string|max:255',
            'student_name_en' => 'nullable|string|max:255',
            'email'           => 'nullable|email|max:255',
            'gender'          => 'nullable|string|max:50',
            'dob'             => 'nullable|string|max:50',
            'parent_name'     => 'nullable|string|max:255',
            'parent_phone'    => 'nullable|string|max:100',
            'address'         => 'nullable|string|max:500',
            'previous_school' => 'nullable|string|max:255',
            'grade_level'     => 'nullable',
            'stream'          => 'nullable|string|max:100',
            'academic_year'   => 'nullable|string|max:100',
            'enrollment_date' => 'nullable|string|max:50',
            'remark'          => 'nullable|string',
        ]);

        if (array_key_exists('classroom_id', $validated)) {
            $cid = $validated['classroom_id'];
            $validated['classroom_id'] = ($cid !== '' && $cid !== null && is_numeric($cid) && DB::table('classrooms')->where('id', (int) $cid)->exists())
                ? (int) $cid
                : null;
        }

        if (empty($validated['status'])) {
            $validated['status'] = 'pending';
        }

        if (empty($validated['enrollment_date'])) {
            $validated['enrollment_date'] = now()->toDateString();
        }

        $enrollment = DB::transaction(function () use ($validated) {
            $enrollment = Enrollment::create($validated);

            if (empty($enrollment->student_code)) {
                $enrollment->update([
                    'student_code' => 'STU' . str_pad((string) $enrollment->id, 6, '0', STR_PAD_LEFT),
                ]);
            }

            if ($enrollment->status === 'approved') {
                $this->syncEnrollmentToStudent($enrollment->id);
            }

            return $enrollment->fresh();
        });

        return response()->json([
            'message' => 'Enrollment created successfully.',
            'data'    => $enrollment,
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $enrollment = Enrollment::find($id);
        if (!$enrollment) {
            return response()->json([
                'message' => "Enrollment #{$id} not found.",
            ], 404);
        }

        $validated = $request->validate([
            'status'          => 'nullable|string|max:50',
            'classroom_id'    => 'nullable',
            'student_code'    => 'nullable|string|max:100',
            'student_name'    => 'nullable|string|max:255',
            'student_name_en' => 'nullable|string|max:255',
            'email'           => 'nullable|email|max:255',
            'gender'          => 'nullable|string|max:50',
            'dob'             => 'nullable|string|max:50',
            'parent_name'     => 'nullable|string|max:255',
            'parent_phone'    => 'nullable|string|max:100',
            'address'         => 'nullable|string|max:500',
            'previous_school' => 'nullable|string|max:255',
            'grade_level'     => 'nullable',
            'stream'          => 'nullable|string|max:100',
            'academic_year'   => 'nullable|string|max:100',
            'enrollment_date' => 'nullable|string|max:50',
            'remark'          => 'nullable|string',
        ]);

        if (array_key_exists('classroom_id', $validated)) {
            $cid = $validated['classroom_id'];
            if ($cid === '' || $cid === null || !is_numeric($cid) || !DB::table('classrooms')->where('id', (int) $cid)->exists()) {
                $validated['classroom_id'] = null;
            } else {
                $validated['classroom_id'] = (int) $cid;
            }
        }

        if (array_key_exists('grade_level', $validated) && ($validated['grade_level'] === '' || $validated['grade_level'] === null)) {
            $validated['grade_level'] = null;
        }

        DB::transaction(function () use ($enrollment, $validated) {
            $enrollment->update($validated);
            $enrollment->refresh();

            if ($enrollment->status === 'approved') {
                $this->syncEnrollmentToStudent($enrollment->id);
            }
        });

        return response()->json([
            'message' => 'Enrollment updated successfully.',
            'data'    => $enrollment->fresh(),
        ]);
    }

    public function destroy(int $id)
    {
        $enrollment = Enrollment::find($id);
        if (!$enrollment) {
            return response()->json([
                'message' => "Enrollment #{$id} not found.",
            ], 404);
        }

        $enrollment->delete();

        return response()->json([
            'message' => 'Enrollment deleted successfully.',
        ]);
    }

    public function approve(Request $request, int $id)
    {
        Log::info('HIT APPROVE', [
            'id'      => $id,
            'payload' => $request->all(),
        ]);

        $enrollment = Enrollment::find($id);
        if (!$enrollment) {
            return response()->json([
                'message' => "Enrollment #{$id} not found.",
            ], 404);
        }

        try {
            DB::transaction(function () use ($enrollment, $request) {
                $updateData = ['status' => 'approved'];

                if ($request->filled('classroom_id') && is_numeric($request->input('classroom_id'))) {
                    $cid = (int) $request->input('classroom_id');
                    if (DB::table('classrooms')->where('id', $cid)->exists()) {
                        $updateData['classroom_id'] = $cid;
                    }
                }

                if ($request->filled('remark')) {
                    $updateData['remark'] = $request->input('remark');
                }

                $enrollment->update($updateData);
                $this->syncEnrollmentToStudent($enrollment->id);
            });

            return response()->json([
                'message' => 'Enrollment approved and added to students.',
                'data'    => $enrollment->fresh(),
            ]);
        } catch (\Throwable $e) {
            Log::error('Enrollment approve failed', [
                'enrollment_id' => $id,
                'error'         => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'មិនអាចអនុម័តការចុះឈ្មោះបានទេ: ' . $e->getMessage(),
            ], 422);
        }
    }

    protected function syncEnrollmentToStudent(int $enrollmentId): void
    {
        $e = DB::table('enrollments')->where('id', $enrollmentId)->first();
        if (!$e) {
            return;
        }

        $studentCode = trim((string) ($e->student_code ?? ''));
        if ($studentCode === '') {
            do {
                $studentCode = 'STU' . str_pad((string) random_int(1, 999999), 6, '0', STR_PAD_LEFT);
            } while (DB::table('students')->where('student_code', $studentCode)->exists());

            DB::table('enrollments')->where('id', $e->id)->update(['student_code' => $studentCode]);
        }

        $userId = (!empty($e->user_id) && DB::table('users')->where('id', $e->user_id)->exists())
            ? (int) $e->user_id
            : (int) (DB::table('students')->where('student_code', $studentCode)->value('user_id') ?? 0);

        if (!$userId) {
            $email = !empty($e->email)
                ? trim((string) $e->email)
                : (strtolower($studentCode) . '@school.local');

            $existingUserId = DB::table('users')->where('email', $email)->value('id');

            if ($existingUserId) {
                $userId = (int) $existingUserId;
            } else {
                $userId = (int) DB::table('users')->insertGetId([
                    'name'       => $e->student_name_en ?: ($e->student_name ?: $studentCode),
                    'email'      => $email,
                    'password'   => Hash::make(Str::random(16)),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $classroomId = (!empty($e->classroom_id) && DB::table('classrooms')->where('id', $e->classroom_id)->exists())
            ? (int) $e->classroom_id
            : null;

        $gRaw = strtolower(trim((string) ($e->gender ?? '')));
        $gender = in_array($gRaw, ['f', 'female', 'ស្រី'], true) ? 'female' : 'male';

        $dob = !empty($e->dob) ? $e->dob : null;
        $fullNameKm = $e->student_name ?: $studentCode;
        $fullNameEn = $e->student_name_en ?: $fullNameKm;

        $studentId = DB::table('students')->where('student_code', $studentCode)->value('id');

        $rawData = [
            'user_id'              => $userId,
            'enrollment_id'        => $e->id,
            'student_code'         => $studentCode,
            'full_name_km'         => $fullNameKm,
            'full_name_en'         => $fullNameEn,
            'name'                 => $fullNameEn,
            'gender'               => $gender,
            'dob'                  => $dob,
            'father_name'          => $e->parent_name ?? null,
            'classroom_id'         => $classroomId,
            'stream'               => $e->stream ?: 'science',
            'parent_phone'         => $e->parent_phone,
            'current_address'      => $e->address,
            'lower_secondary_type' => $e->previous_school,
            'status'               => 'active',
            'updated_at'           => now(),
        ];

        $studentCols = Schema::getColumnListing('students');
        $data = array_intersect_key($rawData, array_flip($studentCols));

        if ($studentId) {
            DB::table('students')->where('id', $studentId)->update($data);
        } else {
            if (in_array('created_at', $studentCols, true)) {
                $data['created_at'] = now();
            }
            $studentId = (int) DB::table('students')->insertGetId($data);
        }

        $enrollCols = Schema::getColumnListing('enrollments');
        $enrollmentUpdate = array_intersect_key([
            'student_id' => $studentId,
            'user_id'    => $userId,
            'updated_at' => now(),
        ], array_flip($enrollCols));

        if (!empty($enrollmentUpdate)) {
            DB::table('enrollments')->where('id', $e->id)->update($enrollmentUpdate);
        }
    }
}