<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class Grade extends Model
{
    protected $fillable = [
        'student_id',
        'subject_id',
        'classroom_id',
        'academic_year_id',
        'month',
        'semester',
        'score',
        'is_locked',
    ];

    protected function casts(): array
    {
        return [
            'score'     => 'float',
            'is_locked' => 'boolean',
        ];
    }

    public function scopeForPeriod(Builder $query, int|string $academicYearId, string $semester, int|string|null $month = null): Builder
    {
        $table = $this->getTable();
        if (!Schema::hasTable($table)) {
            return $query;
        }

        $cols = Schema::getColumnListing($table);
        if (in_array('academic_year_id', $cols, true)) {
            $query->where('academic_year_id', $academicYearId);
        }
        if (in_array('semester', $cols, true)) {
            $query->where('semester', $semester);
        }
        if ($month !== null && in_array('month', $cols, true)) {
            $query->where('month', $month);
        }

        return $query;
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }
}