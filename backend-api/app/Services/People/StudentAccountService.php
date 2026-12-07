<?php

namespace App\Services\People;

use App\Models\Student;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class StudentAccountService
{
    public function syncForCreate(Request $request, string $studentCode, string $fullNameKm = ''): array
    {
        $email = trim((string) $request->input('email', ''));
        $rawPassword = (string) $request->input('password', '');

        if ($email === '' && $rawPassword === '') {
            return ['user_id' => null, 'error' => null];
        }

        if ($email === '') {
            $email = strtolower($studentCode) . '@student.local';
        }

        $existingUser = User::where('email', $email)->first();
        if ($existingUser) {
            return ['user_id' => $existingUser->id, 'error' => null];
        }

        $name = trim($fullNameKm) !== '' ? trim($fullNameKm) : $studentCode;
        $passwordToHash = $rawPassword !== '' ? $rawPassword : Str::random(12);

        $user = User::create([
            'name'     => $name,
            'email'    => $email,
            'password' => Hash::make($passwordToHash),
        ]);

        $this->assignStudentRole($user);

        return ['user_id' => $user->id, 'error' => null];
    }

    public function syncForUpdate(Request $request, Student $student, string $studentCode, string $fullNameKm = ''): array
    {
        $email = trim((string) $request->input('email', ''));
        $rawPassword = (string) $request->input('password', '');
        $user = $student->user_id ? User::find($student->user_id) : null;

        if ($email !== '') {
            $conflict = User::where('email', $email)
                ->when($user, fn ($q) => $q->where('id', '!=', $user->id))
                ->first();

            if ($conflict) {
                return [
                    'user_id' => $user?->id,
                    'error'   => 'អ៊ីមែលនេះត្រូវបានប្រើប្រាស់រួចហើយ (Email already in use)',
                ];
            }
        }

        if (!$user) {
            if ($email === '' && $rawPassword === '') {
                return ['user_id' => null, 'error' => null];
            }

            return $this->syncForCreate($request, $studentCode, $fullNameKm);
        }

        $updates = [];
        if (trim($fullNameKm) !== '') {
            $updates['name'] = trim($fullNameKm);
        }
        if ($email !== '') {
            $updates['email'] = $email;
        }
        if ($rawPassword !== '') {
            $updates['password'] = Hash::make($rawPassword);
        }

        if (!empty($updates)) {
            $user->update($updates);
        }

        $this->assignStudentRole($user);

        return ['user_id' => $user->id, 'error' => null];
    }

    private function assignStudentRole(User $user): void
    {
        if (method_exists($user, 'assignRole')) {
            try {
                if (!$user->hasRole('student')) {
                    $user->assignRole('student');
                }
            } catch (\Throwable $e) {
                Log::warning('Failed to assign student role.', [
                    'user_id' => $user->id,
                    'error'   => $e->getMessage(),
                ]);
            }
        }
    }
}
