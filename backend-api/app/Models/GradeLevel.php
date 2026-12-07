<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class GradeLevel extends Model
{
    protected $fillable = [
        'level',
        'name_km',
        'name_en',
        'streams',
    ];

    protected function casts(): array
    {
        return [
            'level'   => 'integer',
            'streams' => 'array',
        ];
    }

    public function scopeByLevel(Builder $query, int|string $level): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'level')) {
            return $query->where('level', (int) $level);
        }

        return $query;
    }
}