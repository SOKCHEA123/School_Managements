<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class Certificate extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'certificate_type',
        'certificate_number',
        'issue_date',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'date',
        ];
    }

    public function scopeOfType(Builder $query, string $type): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'certificate_type')) {
            return $query->where('certificate_type', $type);
        }

        return $query;
    }

    // ទំនាក់ទំនង៖ លិខិតមួយជាកម្មសិទ្ធិរបស់សិស្សម្នាក់
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}