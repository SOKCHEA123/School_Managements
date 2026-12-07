<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('students')) {
            Schema::create('students', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('users')) {
                    $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('user_id')->index();
                }

                $table->string('student_code')->unique();
                $table->string('full_name_km');
                $table->string('full_name_en')->nullable();
                $table->enum('gender', ['male', 'female'])->index();
                $table->date('dob');

                if (Schema::hasTable('classrooms')) {
                    $table->foreignId('classroom_id')->nullable()->constrained('classrooms')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('classroom_id')->nullable()->index();
                }

                $table->enum('stream', ['none', 'science', 'social_science'])->default('none')->index();
                $table->string('parent_phone', 50)->nullable();
                $table->enum('status', ['active', 'suspended', 'graduated', 'dropped'])->default('active')->index();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('students')) {
            Schema::dropIfExists('students');
        }
    }
};