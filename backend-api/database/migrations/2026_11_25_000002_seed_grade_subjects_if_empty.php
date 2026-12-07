<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('subjects')) {
            return;
        }

        $now = now();
        $hasGradeLevel = Schema::hasColumn('subjects', 'grade_level');
        $hasCoefficient = Schema::hasColumn('subjects', 'coefficient');
        $hasCreatedAt = Schema::hasColumn('subjects', 'created_at');
        $hasUpdatedAt = Schema::hasColumn('subjects', 'updated_at');

        $defaultSubjects = [
            ['name' => 'Khmer Language', 'code' => 'KHM', 'grade_level' => 12, 'coefficient' => 2],
            ['name' => 'Mathematics', 'code' => 'MATH', 'grade_level' => 12, 'coefficient' => 3],
            ['name' => 'Physics', 'code' => 'PHYS', 'grade_level' => 12, 'coefficient' => 2],
            ['name' => 'Chemistry', 'code' => 'CHEM', 'grade_level' => 12, 'coefficient' => 2],
            ['name' => 'Biology', 'code' => 'BIO', 'grade_level' => 12, 'coefficient' => 2],
            ['name' => 'English', 'code' => 'ENG', 'grade_level' => 12, 'coefficient' => 2],
            ['name' => 'History', 'code' => 'HIST', 'grade_level' => 12, 'coefficient' => 1],
        ];

        $existingCodes = DB::table('subjects')
            ->whereIn('code', array_column($defaultSubjects, 'code'))
            ->pluck('code')
            ->all();

        $rowsToInsert = [];
        foreach ($defaultSubjects as $subject) {
            if (in_array($subject['code'], $existingCodes, true)) {
                continue;
            }

            $row = [
                'name' => $subject['name'],
                'code' => $subject['code'],
            ];

            if ($hasGradeLevel) {
                $row['grade_level'] = $subject['grade_level'];
            }

            if ($hasCoefficient) {
                $row['coefficient'] = $subject['coefficient'];
            }

            if ($hasCreatedAt) {
                $row['created_at'] = $now;
            }

            if ($hasUpdatedAt) {
                $row['updated_at'] = $now;
            }

            $rowsToInsert[] = $row;
        }

        if ($rowsToInsert !== []) {
            DB::table('subjects')->insert($rowsToInsert);
        }
    }

    public function down(): void
    {
        // Keep default subjects because grades may already reference them.
    }
};