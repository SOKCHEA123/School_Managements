<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Schema;

class Classroom extends Model
{
    protected $fillable = [
        'name',
        'grade_level',
        'stream',
        'room_number',
        'academic_year_id',
        'homeroom_teacher_id',
    ];

    public function scopeForAcademicYear(Builder $query, int|string $academicYearId): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'academic_year_id')) {
            return $query->where('academic_year_id', $academicYearId);
        }

        return $query;
    }

    public function scopeForGradeLevel(Builder $query, int|string $gradeLevel): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'grade_level')) {
            return $query->where('grade_level', $gradeLevel);
        }

        return $query;
    }

    public function homeroomTeacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'homeroom_teacher_id');
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }
}