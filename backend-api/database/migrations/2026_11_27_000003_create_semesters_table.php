<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('semesters')) {
            Schema::create('semesters', function (Blueprint $table) {
                $table->id();
                $table->string('code', 20)->unique();
                $table->string('name_km', 100);
                $table->string('name_en', 100);
                $table->date('start_date')->nullable();
                $table->date('end_date')->nullable();
                $table->boolean('is_active')->default(true)->index();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('semesters')) {
            return;
        }

        $now = now();
        $defaultSemesters = [
            [
                'code'       => 'semester_1',
                'name_km'    => 'ឆមាសទី ១',
                'name_en'    => 'Semester 1',
                'start_date' => null,
                'end_date'   => null,
                'is_active'  => true,
            ],
            [
                'code'       => 'semester_2',
                'name_km'    => 'ឆមាសទី ២',
                'name_en'    => 'Semester 2',
                'start_date' => null,
                'end_date'   => null,
                'is_active'  => true,
            ],
        ];

        $existingCodes = DB::table('semesters')
            ->whereIn('code', array_column($defaultSemesters, 'code'))
            ->pluck('code')
            ->all();

        $rowsToInsert = [];
        foreach ($defaultSemesters as $semester) {
            if (in_array($semester['code'], $existingCodes, true)) {
                continue;
            }

            $rowsToInsert[] = $semester + [
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($rowsToInsert !== []) {
            DB::table('semesters')->insert($rowsToInsert);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('semesters')) {
            Schema::dropIfExists('semesters');
        }
    }
};