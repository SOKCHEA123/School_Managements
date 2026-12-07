<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Schema;

class Subject extends Model
{
    protected $fillable = [
        'name',
        'code',
        'coefficient',
        'grade_level',
    ];

    protected function casts(): array
    {
        return [
            'coefficient' => 'float',
        ];
    }

    public function scopeForGradeLevel(Builder $query, int|string $gradeLevel): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'grade_level')) {
            return $query->where('grade_level', $gradeLevel);
        }

        return $query;
    }

    public function grades(): HasMany
    {
        return $this->hasMany(Grade::class);
    }
}