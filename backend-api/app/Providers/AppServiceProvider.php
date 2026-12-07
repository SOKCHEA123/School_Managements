<?php

namespace App\Providers;

use App\Models\Grade;
use App\Policies\GradePolicy;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Grade::class, GradePolicy::class);

        $this->ensurePostgresColumns();

        // Implicitly grant 'admin' or 'principal' full access when user is active
        Gate::before(function ($user, string $ability) {
            if (!$user) {
                return null;
            }

            if (isset($user->is_active) && !(bool) $user->is_active) {
                return false;
            }

            if (
                $user->user_type === 'admin'
                || $user->hasRole('admin')
                || $user->hasRole('principal')
                || empty($user->user_type)
            ) {
                return true;
            }

            return null;
        });
    }

    private function ensurePostgresColumns(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        $columnDefinitions = [
            'users' => [
                'is_active'  => 'BOOLEAN DEFAULT TRUE',
                'user_type'  => "VARCHAR(50) DEFAULT 'admin'",
                'student_id' => 'VARCHAR(255) NULL',
                'username'   => 'VARCHAR(255) NULL',
            ],
            'academic_years' => [
                'name'       => "VARCHAR(255) NULL DEFAULT '2025-2026'",
                'start_date' => 'DATE NULL',
                'end_date'   => 'DATE NULL',
                'is_current' => 'BOOLEAN DEFAULT FALSE',
            ],
            'classrooms' => [
                'academic_year_id' => 'BIGINT NULL',
                'room_number'      => "VARCHAR(50) NULL DEFAULT '101'",
            ],
        ];

        try {
            foreach ($columnDefinitions as $table => $columns) {
                if (!Schema::hasTable($table)) {
                    continue;
                }

                foreach ($columns as $column => $definition) {
                    if (!Schema::hasColumn($table, $column)) {
                        DB::statement("ALTER TABLE \"{$table}\" ADD COLUMN IF NOT EXISTS \"{$column}\" {$definition}");
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to ensure PostgreSQL columns in AppServiceProvider: ' . $e->getMessage());
        }
    }
}