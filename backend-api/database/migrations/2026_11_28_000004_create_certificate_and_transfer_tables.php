<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // លិខិតបញ្ជាក់ការសិក្សា
        if (!Schema::hasTable('certificates')) {
            Schema::create('certificates', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                $table->string('certificate_type', 100)->index();
                $table->string('certificate_number')->unique();
                $table->date('issue_date')->index();
                $table->text('remarks')->nullable();
                $table->timestamps();
            });
        }

        // ការផ្ទេរការសិក្សា
        if (!Schema::hasTable('student_transfers')) {
            Schema::create('student_transfers', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                $table->enum('transfer_type', ['in', 'out'])->index();
                $table->date('transfer_date')->index();
                $table->string('previous_school')->nullable();
                $table->string('new_school')->nullable();
                $table->text('reason')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('student_transfers')) {
            Schema::dropIfExists('student_transfers');
        }

        if (Schema::hasTable('certificates')) {
            Schema::dropIfExists('certificates');
        }
    }
};