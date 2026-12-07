<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class Semester extends Model
{
    protected $fillable = [
        'code',
        'name_km',
        'name_en',
        'start_date',
        'end_date',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date:Y-m-d',
            'end_date'   => 'date:Y-m-d',
            'is_active'  => 'boolean',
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

    public function scopeByCode(Builder $query, string $code): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'code')) {
            return $query->where('code', $code);
        }

        return $query;
    }
}