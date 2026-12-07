<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class StudentPortalController extends Controller
{
    /**
     * Safely resolve the student model from the authenticated user.
     */
    protected function getStudentForUser($user): ?Student
    {
        if (!$user || !Schema::hasTable('students')) {
            return null;
        }

        $studentCols = Schema::getColumnListing('students');

        // ១. អាទិភាពខ្ពស់បំផុត៖ រកតាម student_id (student_code) របស់ User ដើម្បីកុំឱ្យច្រឡំពេលមាន user_id ស្ទួន
        if (!empty($user->student_id) && in_array('student_code', $studentCols, true)) {
            $student = Student::whereRaw('LOWER(student_code) = ?', [strtolower((string) $user->student_id)])->first();
            if ($student) {
                if (in_array('user_id', $studentCols, true) && (int) ($student->user_id ?? 0) !== (int) $user->id) {
                    try {
                        DB::transaction(function () use ($student, $user) {
                            $student->user_id = $user->id;
                            $student->save();
                        });
                    } catch (\Throwable $e) {
                    }
                }

                return $student;
            }
        }

        // ២. បើគ្មាន student_id ទេ រកតាម user_id
        if (in_array('user_id', $studentCols, true)) {
            $student = Student::where('user_id', $user->id)->first();
            if ($student) {
                return $student;
            }
        }

        try {
            if (method_exists($user, 'student') && $user->student) {
                return $user->student;
            }
        } catch (\Throwable $e) {
        }

        return null;
    }

    public function getProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        $student = $this->getStudentForUser($user);

        if (!$student) {
            return response()->json([
                'id'           => $user->id,
                'student_code' => $user->student_id ?? null,
                'name_km'      => $user->name,
                'name_en'      => $user->username ?? $user->name,
                'gender'       => null,
                'classroom'    => null,
                'grade'        => null,
                'stream'       => null,
                'status'       => $user->is_active ?? null,
                'message'      => 'មិនទាន់មានទិន្នន័យសិស្សភ្ជាប់ជាមួយគណនីនេះឡើយ',
            ]);
        }

        try {
            $relations = [];
            if (method_exists($student, 'classroom') && Schema::hasTable('classrooms')) {
                $relations[] = Schema::hasTable('academic_years') ? 'classroom.academicYear' : 'classroom';
            }
            if (!empty($relations)) {
                $student->loadMissing($relations);
            }
        } catch (\Throwable $e) {
        }

        $classroomName = $student->classroom?->name ?? null;

        return response()->json([
            'id'           => $student->id,
            'student_code' => $student->student_code ?? ($user->student_id ?? null),
            'name_km'      => $student->full_name_km ?? $user->name,
            'name_en'      => $student->full_name_en ?? $user->name,
            'gender'       => $student->gender ?? null,
            'dob'          => $student->dob ?? null,
            'father_name'  => $student->father_name ?? null,
            'mother_name'  => $student->mother_name ?? null,
            'address'      => $student->current_address ?? null,
            'classroom'    => $classroomName,
            'grade'        => $classroomName,
            'stream'       => $student->stream ?? null,
            'parent_phone' => $student->parent_phone ?? null,
            'status'       => $student->status ?? null,
        ]);
    }

    public function getGrades(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        $student = $this->getStudentForUser($user);

        if (!$student) {
            return response()->json([
                'data' => [],
                'student' => [
                    'id'           => $user->id,
                    'student_code' => $user->student_id ?? null,
                    'name_km'      => $user->name,
                    'classroom'    => null,
                ],
                'message' => 'មិនទាន់មានទិន្នន័យពិន្ទុសម្រាប់គណនីនេះឡើយ',
            ]);
        }

        try {
            if (method_exists($student, 'classroom') && Schema::hasTable('classrooms')) {
                $student->loadMissing('classroom');
            }
        } catch (\Throwable $e) {
        }

        $grades = [];
        try {
            if (method_exists($student, 'grades') && Schema::hasTable('grades')) {
                $gradeCols = Schema::getColumnListing('grades');
                $query = $student->grades();

                if (Schema::hasTable('subjects')) {
                    $subCols = Schema::getColumnListing('subjects');
                    $desiredSub = array_values(array_intersect(['id', 'name', 'code', 'coefficient'], $subCols));
                    $query->with('subject:' . implode(',', !empty($desiredSub) ? $desiredSub : ['id']));
                }

                if (in_array('academic_year_id', $gradeCols, true)) {
                    $query->orderByDesc('academic_year_id');
                }
                if (in_array('month', $gradeCols, true)) {
                    $query->orderByDesc('month');
                }

                $grades = $query->get();
            }
        } catch (\Throwable $e) {
            $grades = [];
        }

        return response()->json([
            'data' => $grades,
            'student' => [
                'id'           => $student->id,
                'student_code' => $student->student_code ?? ($user->student_id ?? null),
                'name_km'      => $student->full_name_km ?? $user->name,
                'name_en'      => $student->full_name_en ?? $user->name,
                'classroom'    => $student->classroom?->name ?? null,
                'stream'       => $student->stream ?? null,
            ],
        ]);
    }

    public function getAttendance(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        $student = $this->getStudentForUser($user);

        if (!$student) {
            return response()->json([
                'data'    => [],
                'message' => 'មិនទាន់មានទិន្នន័យវត្តមានសម្រាប់គណនីនេះឡើយ',
            ]);
        }

        try {
            if (method_exists($student, 'attendances') && Schema::hasTable('attendances')) {
                $attCols = Schema::getColumnListing('attendances');
                $perPage = max(1, min((int) $request->input('per_page', 20), 100));
                $query = $student->attendances();

                if (in_array('date', $attCols, true)) {
                    $query->orderByDesc('date');
                } elseif (in_array('id', $attCols, true)) {
                    $query->orderByDesc('id');
                }

                return response()->json($query->paginate($perPage));
            }
        } catch (\Throwable $e) {
        }

        return response()->json([
            'data'    => [],
            'message' => 'មិនទាន់មានទិន្នន័យវត្តមានសម្រាប់គណនីនេះឡើយ',
        ]);
    }
}