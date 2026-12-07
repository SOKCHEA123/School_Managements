<?php

namespace App\Services\People;

use App\Models\Classroom;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TeacherAccountService
{
    /**
     * Resolve an existing user by email, or create a new teacher user.
     */
    public function resolveOrCreateUser(
        string $teacherCode,
        string $fullNameKm,
        ?string $email,
        ?string $password = null
    ): User {
        $resolvedEmail = !empty($email)
            ? strtolower(trim($email))
            : strtolower(trim($teacherCode)) . '@hunsensnoul.edu.kh';

        $user = User::where('email', $resolvedEmail)->first();

        if (!$user) {
            $user = User::create([
                'name'     => $fullNameKm,
                'email'    => $resolvedEmail,
                'password' => Hash::make($password ?: '12345678'),
            ]);

            if (method_exists($user, 'assignRole')) {
                try {
                    $user->assignRole('teacher');
                } catch (\Throwable $e) {
                    // Role may not exist yet; ignore silently.
                }
            }
        }

        return $user;
    }

    /**
     * Sync the homeroom classroom for a teacher.
     * Clears any previous assignment, then sets the new one if provided.
     */
    public function syncHomeroomClassroom(int $teacherId, mixed $classroomId): void
    {
        DB::transaction(function () use ($teacherId, $classroomId) {
            Classroom::where('homeroom_teacher_id', $teacherId)
                ->update(['homeroom_teacher_id' => null]);

            if (!empty($classroomId)) {
                Classroom::where('id', $classroomId)
                    ->update(['homeroom_teacher_id' => $teacherId]);
            }
        });
    }

    /**
     * Clear the homeroom classroom assignment for a teacher.
     */
    public function clearHomeroomClassroom(Teacher $teacher): void
    {
        Classroom::where('homeroom_teacher_id', $teacher->id)
            ->update(['homeroom_teacher_id' => null]);
    }
}