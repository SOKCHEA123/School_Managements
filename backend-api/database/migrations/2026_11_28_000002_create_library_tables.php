<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // សៀវភៅ
        if (!Schema::hasTable('books')) {
            Schema::create('books', function (Blueprint $table) {
                $table->id();
                $table->string('title');
                $table->string('author')->nullable();
                $table->string('isbn')->unique()->nullable();
                $table->string('category', 100)->nullable()->index();
                $table->integer('quantity')->default(1);
                $table->integer('available_quantity')->default(1);
                $table->timestamps();
            });
        }

        // ការខ្ចីសៀវភៅ
        if (!Schema::hasTable('book_borrowings')) {
            Schema::create('book_borrowings', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('books')) {
                    $table->foreignId('book_id')->constrained('books')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('book_id')->index();
                }

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                $table->date('borrow_date')->index();
                $table->date('due_date')->index();
                $table->date('return_date')->nullable();
                $table->enum('status', ['borrowed', 'returned', 'overdue'])->default('borrowed')->index();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('book_borrowings')) {
            Schema::dropIfExists('book_borrowings');
        }

        if (Schema::hasTable('books')) {
            Schema::dropIfExists('books');
        }
    }
};