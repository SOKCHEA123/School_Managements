<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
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

        if (DB::table('grade_levels')->exists()) {
            return;
        }

        $now = now();
        foreach (range(7, 12) as $level) {
            DB::table('grade_levels')->insert([
                'level' => $level,
                'name_km' => 'ថ្នាក់ទី ' . $level,
                'name_en' => 'Grade ' . $level,
                'streams' => json_encode($level >= 11 ? ['science', 'social_science'] : ['none']),
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('grade_levels');
    }
};
