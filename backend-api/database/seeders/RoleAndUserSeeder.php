<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndUserSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // ១. បង្កើត Roles ស្តង់ដារតាម UI (អាចបន្ថែម 'parent', 'staff' តាមក្រោយបើត្រូវការ)
        $roles = [
            'ADMIN',
            'PRINCIPAL',
            'VICE_PRINCIPAL',
            'ACADEMIC_STAFF',
            'TEACHER',
            'STUDENT',
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate([
                'name'       => $role,
                'guard_name' => 'web',
            ]);
        }

        // ២. បង្កើត Super Admin User
        $admin = User::firstOrCreate(
            ['email' => 'admin@school.edu.kh'],
            [
                'name'      => 'អ្នកគ្រប់គ្រងជាន់ខ្ពស់',
                'password'  => Hash::make('12345678'),
                'user_type' => 'ADMIN',
                'is_active' => true,
                'username'  => 'admin',
            ]
        );
        $admin->syncRoles(['ADMIN']);

        // ៣. បង្កើត Teacher User គំរូ
        $teacher = User::firstOrCreate(
            ['email' => 'teacher@school.edu.kh'],
            [
                'name'      => 'គ្រូបង្រៀន គំរូ',
                'password'  => Hash::make('12345678'),
                'user_type' => 'TEACHER',
                'is_active' => true,
                'username'  => 'teacher',
            ]
        );
        $teacher->syncRoles(['TEACHER']);

        $this->command->info('✅ Standard Roles (6) និង Demo Users ត្រូវបានបង្កើតរួចរាល់!');
    }
}