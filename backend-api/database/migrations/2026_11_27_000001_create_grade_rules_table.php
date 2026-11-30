<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('grade_rules')) {
            Schema::create('grade_rules', function (Blueprint $table) {
                $table->id();
                $table->string('grade', 5);
                $table->string('label_km');
                $table->decimal('min_score', 5, 2);
                $table->decimal('max_score', 5, 2);
                $table->decimal('gpa_point', 3, 2)->default(0);
                $table->string('level_group', 30)->default('all');
                $table->boolean('is_active')->default(true);
                $table->timestamps();
                $table->unique(['grade', 'level_group']);
            });
        }

        if (DB::table('grade_rules')->exists()) {
            return;
        }

        $now = now();
        DB::table('grade_rules')->insert([
            ['grade' => 'A', 'label_km' => 'ល្អប្រសើរ', 'min_score' => 85, 'max_score' => 100, 'gpa_point' => 4.00, 'level_group' => 'all', 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
            ['grade' => 'B', 'label_km' => 'ល្អណាស់', 'min_score' => 75, 'max_score' => 84.99, 'gpa_point' => 3.50, 'level_group' => 'all', 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
            ['grade' => 'C', 'label_km' => 'ល្អ', 'min_score' => 65, 'max_score' => 74.99, 'gpa_point' => 3.00, 'level_group' => 'all', 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
            ['grade' => 'D', 'label_km' => 'ល្អបង្គួរ', 'min_score' => 55, 'max_score' => 64.99, 'gpa_point' => 2.50, 'level_group' => 'all', 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
            ['grade' => 'E', 'label_km' => 'មធ្យម', 'min_score' => 50, 'max_score' => 54.99, 'gpa_point' => 2.00, 'level_group' => 'all', 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
            ['grade' => 'F', 'label_km' => 'មិនជាប់', 'min_score' => 0, 'max_score' => 49.99, 'gpa_point' => 0.00, 'level_group' => 'all', 'is_active' => true, 'created_at' => $now, 'updated_at' => $now],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('grade_rules');
    }
};
