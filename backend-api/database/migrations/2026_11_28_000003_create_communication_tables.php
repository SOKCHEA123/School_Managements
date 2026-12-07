<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('announcements')) {
            Schema::create('announcements', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('users')) {
                    $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('user_id')->index();
                }

                $table->string('title');
                $table->text('content');
                $table->date('published_date')->index();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('notifications')) {
            Schema::create('notifications', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('users')) {
                    $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('user_id')->nullable()->index();
                }

                $table->string('title');
                $table->text('message');
                $table->boolean('is_read')->default(false)->index();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('events')) {
            Schema::create('events', function (Blueprint $table): void {
                $table->id();
                $table->string('title');
                $table->text('description')->nullable();
                $table->dateTime('start_date')->index();
                $table->dateTime('end_date')->nullable();
                $table->string('location')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        foreach (['events', 'notifications', 'announcements'] as $tableName) {
            if (Schema::hasTable($tableName)) {
                Schema::dropIfExists($tableName);
            }
        }
    }
};