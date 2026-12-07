<?php

namespace App\Policies;

use App\Models\Classroom;
use App\Models\Grade;
use App\Models\User;

class GradePolicy
{
    private const STAFF_ROLES = ['admin', 'principal', 'vice_principal', 'academic_staff'];
    private const LOCK_ROLES  = ['admin', 'principal'];

    private function isActiveUser(User $user): bool
    {
        return !isset($user->is_active) || (bool) $user->is_active;
    }

    public function input(User $user, Classroom $classroom): bool
    {
        if (!$this->isActiveUser($user)) {
            return false;
        }

        // Admin / Principal / Vice Principal / Academic Staff អាចបញ្ចូលបានគ្រប់ថ្នាក់
        if ($user->hasAnyRole(self::STAFF_ROLES) || in_array($user->user_type, self::STAFF_ROLES, true)) {
            return true;
        }

        // Homeroom Teacher / Teacher បញ្ចូលបានតែថ្នាក់ដែលខ្លួនទទួលបន្ទុក
        if ($user->hasAnyRole(['homeroom_teacher', 'teacher']) || in_array($user->user_type, ['homeroom_teacher', 'teacher'], true)) {
            $teacher = $user->teacher;

            return $teacher !== null
                && $classroom->homeroom_teacher_id !== null
                && (int) $classroom->homeroom_teacher_id === (int) $teacher->id;
        }

        return false;
    }

    public function update(User $user, Grade $grade): bool
    {
        if (!$this->isActiveUser($user)) {
            return false;
        }

        // បើពិន្ទុត្រូវបានចាក់សោ (locked) ត្រូវការសិទ្ធិ lock/unlock ទើបអាចកែបាន
        if ((bool) $grade->is_locked && !$this->lock($user)) {
            return false;
        }

        $classroom = $grade->classroom;

        return $classroom instanceof Classroom && $this->input($user, $classroom);
    }

    public function lock(User $user): bool
    {
        if (!$this->isActiveUser($user)) {
            return false;
        }

        // Admin / Principal អាចបិទ/ចាក់សោពិន្ទុ
        return $user->hasAnyRole(self::LOCK_ROLES) || in_array($user->user_type, self::LOCK_ROLES, true);
    }

    public function unlock(User $user): bool
    {
        return $this->lock($user);
    }
}