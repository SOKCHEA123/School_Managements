<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class GradeRule extends Model
{
    protected $fillable = [
        'grade',
        'label_km',
        'min_score',
        'max_score',
        'gpa_point',
        'level_group',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'min_score' => 'float',
            'max_score' => 'float',
            'gpa_point' => 'float',
            'is_active' => 'boolean',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'is_active')) {
            return $query->where('is_active', true);
        }

        return $query;
    }

    public function scopeMatchingScore(Builder $query, float|int $score, ?string $levelGroup = null): Builder
    {
        $table = $this->getTable();
        if (!Schema::hasTable($table)) {
            return $query;
        }

        $cols = Schema::getColumnListing($table);
        if (in_array('min_score', $cols, true)) {
            $query->where('min_score', '<=', (float) $score);
        }
        if (in_array('max_score', $cols, true)) {
            $query->where('max_score', '>=', (float) $score);
        }
        if ($levelGroup !== null && $levelGroup !== '' && in_array('level_group', $cols, true)) {
            $query->where('level_group', $levelGroup);
        }

        return $query;
    }
}