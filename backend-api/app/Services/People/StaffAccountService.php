<?php

namespace App\Services\People;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class StaffAccountService
{
    public function createStaff(array $attributes, ?string $role = null): User
    {
        $payload = $attributes;
        $payload['password'] = Hash::make((string) $payload['password']);

        $staff = User::create($payload);

        if (!empty($role) && method_exists($staff, 'assignRole')) {
            try {
                $staff->assignRole($role);
            } catch (\Throwable $e) {
            }
        }

        return $staff;
    }

    public function updateStaff(User $staff, array $attributes): User
    {
        $payload = $attributes;

        if (!empty($payload['password'])) {
            $payload['password'] = Hash::make((string) $payload['password']);
        } else {
            unset($payload['password']);
        }

        $staff->update($payload);

        return $staff->fresh(['roles']) ?? $staff;
    }
}