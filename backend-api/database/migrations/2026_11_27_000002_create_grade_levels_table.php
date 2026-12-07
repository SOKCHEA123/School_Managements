<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('grade_levels')) {
            Schema::create('grade_levels', function (Blueprint $table) {
                $table->id();
                $table->unsignedTinyInteger('level')->unique();
                $table->string('name_km', 100);
                $table->string('name_en', 100);
                $table->json('streams');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('grade_levels')) {
            return;
        }

        $now = now();
        $levels = range(7, 12);

        $existingLevels = DB::table('grade_levels')
            ->whereIn('level', $levels)
            ->pluck('level')
            ->all();

        $rowsToInsert = [];
        foreach ($levels as $level) {
            if (in_array($level, $existingLevels, true)) {
                continue;
            }

            $streams = $level >= 11 ? ['science', 'social_science'] : ['none'];

            $rowsToInsert[] = [
                'level'      => $level,
                'name_km'    => 'ថ្នាក់ទី ' . $level,
                'name_en'    => 'Grade ' . $level,
                'streams'    => json_encode($streams, JSON_THROW_ON_ERROR),
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($rowsToInsert !== []) {
            DB::table('grade_levels')->insert($rowsToInsert);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('grade_levels')) {
            Schema::dropIfExists('grade_levels');
        }
    }
};