<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('subjects') || DB::table('subjects')->exists()) {
            return;
        }

        $now = now();
        DB::table('subjects')->insert([
            ['name' => 'Khmer Language', 'code' => 'KHM', 'grade_level' => 12, 'coefficient' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Mathematics', 'code' => 'MATH', 'grade_level' => 12, 'coefficient' => 3, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Physics', 'code' => 'PHYS', 'grade_level' => 12, 'coefficient' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Chemistry', 'code' => 'CHEM', 'grade_level' => 12, 'coefficient' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Biology', 'code' => 'BIO', 'grade_level' => 12, 'coefficient' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'English', 'code' => 'ENG', 'grade_level' => 12, 'coefficient' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'History', 'code' => 'HIST', 'grade_level' => 12, 'coefficient' => 1, 'created_at' => $now, 'updated_at' => $now],
        ]);
    }

    public function down(): void
    {
        // Keep default subjects because grades may already reference them.
    }
};
