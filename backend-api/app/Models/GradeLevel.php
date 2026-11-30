<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GradeLevel extends Model
{
    protected $fillable = [
        'level',
        'name_km',
        'name_en',
        'streams',
    ];

    protected $casts = [
        'level' => 'integer',
        'streams' => 'array',
    ];
}
