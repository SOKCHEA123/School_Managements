<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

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

    protected $casts = [
        'min_score' => 'float',
        'max_score' => 'float',
        'gpa_point' => 'float',
        'is_active' => 'boolean',
    ];
}
