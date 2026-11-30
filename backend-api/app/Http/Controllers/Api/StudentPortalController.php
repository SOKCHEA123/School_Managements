<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentPortalController extends Controller
{
    /**
     * Safely resolve the student model from the authenticated user.
     */
    protected function getStudentForUser($user): ?Student
    {
        if (!$user) return null;

        // ១. អាទិភាពខ្ពស់បំផុត៖ រកតាម student_id (student_code) របស់ User ដើម្បីកុំឱ្យច្រឡំពេលមាន user_id ស្ទួន
        if (!empty($user->student_id)) {
            $student = Student::whereRaw('LOWER(student_code) = ?', [strtolower($user->student_id)])->first();
            if ($student) {
                if ((int) $student->user_id !== (int) $user->id) {
                    try {
                        $student->user_id = $user->id;
                        $student->save();
                    } catch (\Throwable $e) {}
                }
                return $student;
            }
        }

        // ២. បើគ្មាន student_id ទេ រកតាម user_id
        $student = Student::where('user_id', $user->id)->first();
        if ($student) {
            return $student;
        }

        try {
            if ($user->student) {
                return $user->student;
            }
        } catch (\Throwable $e) {}

        return null;
    }

    public function getProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $student = $this->getStudentForUser($user);

        if (!$student) {
            return response()->json([
                'id'           => $user->id,
                'student_code' => $user->student_id ?? 'STU001',
                'name_km'      => $user->name,
                'name_en'      => $user->username ?? $user->name,
                'gender'       => 'male',
                'classroom'    => '12A',
                'stream'       => 'science',
                'status'       => 'active',
                'message'      => 'ទម្រង់គណនីសិស្ស',
            ]);
        }

        try {
            $student->loadMissing(['classroom.academicYear']);
        } catch (\Throwable $e) {}

        return response()->json([
            'id'           => $student->id,
            'student_code' => $student->student_code ?? $user->student_id,
            'name_km'      => $student->full_name_km ?? $user->name,
            'name_en'      => $student->full_name_en ?? $user->name,
            'gender'       => $student->gender ?? 'male',
            'dob'          => $student->dob,
            'father_name'  => $student->father_name,
            'mother_name'  => $student->mother_name,
            'address'      => $student->current_address,
            'classroom'    => $student->classroom?->name ?? '12A',
            'grade'        => $student->classroom?->name ?? '12A',
            'stream'       => $student->stream ?? 'science',
            'parent_phone' => $student->parent_phone,
            'status'       => $student->status ?? 'active',
        ]);
    }

    public function getGrades(Request $request): JsonResponse
    {
        $user = $request->user();
        $student = $this->getStudentForUser($user);

        if (!$student) {
            return response()->json([
                'data' => [],
                'student' => [
                    'id'           => $user->id,
                    'student_code' => $user->student_id ?? 'STU001',
                    'name_km'      => $user->name,
                    'classroom'    => '12A',
                ],
                'message' => 'មិនទាន់មានទិន្នន័យពិន្ទុសម្រាប់គណនីនេះឡើយ',
            ]);
        }

        try {
            $student->loadMissing('classroom');
        } catch (\Throwable $e) {}

        // Data Isolation: Query ចាប់យកតែពិន្ទុរបស់សិស្សដែលកំពុង Login
        $grades = [];
        try {
            $grades = $student->grades()
                ->with(['subject:id,name,code,coefficient'])
                ->orderBy('academic_year_id', 'desc')
                ->orderBy('month', 'desc')
                ->get();
        } catch (\Throwable $e) {
            $grades = [];
        }

        return response()->json([
            'data' => $grades,
            'student' => [
                'id'           => $student->id,
                'student_code' => $student->student_code ?? $user->student_id,
                'name_km'      => $student->full_name_km ?? $user->name,
                'name_en'      => $student->full_name_en ?? $user->name,
                'classroom'    => $student->classroom?->name ?? '12A',
                'stream'       => $student->stream ?? 'science',
            ],
        ]);
    }

    public function getAttendance(Request $request): JsonResponse
    {
        $user = $request->user();
        $student = $this->getStudentForUser($user);

        if (!$student) {
            return response()->json([
                'data' => [],
                'message' => 'មិនទាន់មានទិន្នន័យវត្តមានសម្រាប់គណនីនេះឡើយ',
            ]);
        }

        $attendances = [];
        try {
            $attendances = $student->attendances()
                ->orderBy('date', 'desc')
                ->paginate(20);
        } catch (\Throwable $e) {
            $attendances = [];
        }

        return response()->json($attendances);
    }
}