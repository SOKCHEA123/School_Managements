<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Validator;

class StoreGradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // ការពារតាម Policy / Middleware ក្នុង Controller ឬ Route
    }

    public function rules(): array
    {
        $classroomExists = Schema::hasTable('classrooms') ? '|exists:classrooms,id' : '';
        $subjectExists   = Schema::hasTable('subjects') ? '|exists:subjects,id' : '';
        $yearExists      = Schema::hasTable('academic_years') ? '|exists:academic_years,id' : '';
        $studentExists   = Schema::hasTable('students') ? '|exists:students,id' : '';

        return [
            'classroom_id'      => 'required|integer' . $classroomExists,
            'subject_id'        => 'nullable|integer' . $subjectExists,
            'academic_year_id'  => 'required|integer' . $yearExists,
            'month'             => 'required|integer|between:1,12',
            'semester'          => 'required|in:semester_1,semester_2',
            'grades'            => 'required|array|min:1',
            'grades.*.student_id' => 'required|integer' . $studentExists,
            'grades.*.subject_id' => 'nullable|integer' . $subjectExists,
            'grades.*.score'      => 'required|numeric|between:0,100',
        ];
    }

    public function messages(): array
    {
        return [
            'classroom_id.required'        => 'សូមជ្រើសរើសថ្នាក់រៀន (classroom_id)',
            'classroom_id.exists'          => 'ថ្នាក់រៀនដែលបានជ្រើសរើសមិនមានក្នុងប្រព័ន្ធទេ',
            'subject_id.exists'            => 'មុខវិជ្ជាដែលបានជ្រើសរើសមិនមានក្នុងប្រព័ន្ធទេ',
            'academic_year_id.required'    => 'សូមជ្រើសរើសឆ្នាំសិក្សា (academic_year_id)',
            'academic_year_id.exists'      => 'ឆ្នាំសិក្សាដែលបានជ្រើសរើសមិនមានក្នុងប្រព័ន្ធទេ',
            'month.required'               => 'សូមបញ្ចូលខែ (1-12)',
            'month.between'                => 'ខែត្រូវតែនៅចន្លោះពី ១ ដល់ ១២',
            'semester.required'            => 'សូមជ្រើសរើសឆមាស (semester_1 ឬ semester_2)',
            'semester.in'                  => 'ឆមាសត្រូវតែជា semester_1 ឬ semester_2',
            'grades.required'              => 'សូមបញ្ជូនបញ្ជីពិន្ទុសិស្ស (grades)',
            'grades.array'                 => 'ទិន្នន័យ grades ត្រូវតែជា array',
            'grades.min'                   => 'ត្រូវមានទិន្នន័យពិន្ទុយ៉ាងហោចណាស់ ១ ជួរ',
            'grades.*.student_id.required' => 'សូមជ្រើសរើសសិស្សសម្រាប់ជួរពិន្ទុនីមួយៗ',
            'grades.*.student_id.exists'   => 'មិនមានសិស្សនេះក្នុងប្រព័ន្ធទេ',
            'grades.*.subject_id.exists'   => 'មិនមានមុខវិជ្ជានេះក្នុងប្រព័ន្ធទេ',
            'grades.*.score.required'      => 'សូមបញ្ចូលពិន្ទុសម្រាប់ជួរនីមួយៗ',
            'grades.*.score.numeric'       => 'ពិន្ទុត្រូវតែជាលេខ',
            'grades.*.score.between'       => 'ពិន្ទុត្រូវតែនៅចន្លោះពី ០ ដល់ ១០០',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $defaultSubjectId = $this->input('subject_id');

            foreach ($this->input('grades', []) as $index => $grade) {
                $rowSubjectId = is_array($grade) ? ($grade['subject_id'] ?? null) : null;
                if (empty($rowSubjectId) && empty($defaultSubjectId)) {
                    $validator->errors()->add(
                        "grades.{$index}.subject_id",
                        'ត្រូវកំណត់មុខវិជ្ជា (subject_id) ឱ្យពិន្ទុនីមួយៗ'
                    );
                }
            }
        });
    }
}