<?php

namespace App\Services;

use App\Models\Grade;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpKernel\Exception\HttpException;

class GradeService
{
    public function saveBatchGrades(array $data): int
    {
        $gradeModel = new Grade();
        $table = $gradeModel->getTable();
        $hasTable = Schema::hasTable($table);
        $hasIsLocked = $hasTable && Schema::hasColumn($table, 'is_locked');

        return DB::transaction(function () use ($data, $hasIsLocked) {
            $savedCount = 0;

            foreach ($data['grades'] as $item) {
                $subjectId = $item['subject_id'] ?? $data['subject_id'] ?? null;

                $lookupAttributes = [
                    'student_id'       => $item['student_id'],
                    'subject_id'       => $subjectId,
                    'academic_year_id' => $data['academic_year_id'],
                    'month'            => $data['month'],
                ];

                if (array_key_exists('classroom_id', $data) && $data['classroom_id'] !== null) {
                    $lookupAttributes['classroom_id'] = $data['classroom_id'];
                }

                // ពិនិត្យមើលថាតើទិន្នន័យត្រូវបានចាក់សោ (Locked) រួចរាល់ហើយឬនៅ
                $existing = Grade::query()->where($lookupAttributes)->first();

                if ($existing && $hasIsLocked && (bool) $existing->is_locked) {
                    throw new HttpException(
                        422,
                        "ពិន្ទុសម្រាប់សិស្ស ID {$item['student_id']} ត្រូវបានចាក់សោរួចហើយ មិនអាចកែប្រែបានទេ។"
                    );
                }

                $upsertAttributes = [
                    'student_id'       => $item['student_id'],
                    'subject_id'       => $subjectId,
                    'classroom_id'     => $data['classroom_id'] ?? null,
                    'academic_year_id' => $data['academic_year_id'],
                    'month'            => $data['month'],
                ];

                Grade::query()->updateOrCreate(
                    $upsertAttributes,
                    [
                        'semester' => $data['semester'],
                        'score'    => (float) $item['score'],
                    ]
                );

                $savedCount++;
            }

            return $savedCount;
        });
    }
}