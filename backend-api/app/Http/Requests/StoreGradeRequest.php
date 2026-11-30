<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreGradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // ការពារតាម Policy ក្នុង Controller
    }

    public function rules(): array
    {
        return [
            'classroom_id'      => 'required|exists:classrooms,id',
            'subject_id'        => 'nullable|exists:subjects,id',
            'academic_year_id'  => 'required|exists:academic_years,id',
            'month'             => 'required|integer|between:1,12',
            'semester'          => 'required|in:semester_1,semester_2',
            'grades'            => 'required|array|min:1',
            'grades.*.student_id' => 'required|exists:students,id',
            'grades.*.subject_id' => 'nullable|exists:subjects,id',
            'grades.*.score'      => 'required|numeric|between:0,100',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $defaultSubjectId = $this->input('subject_id');

            foreach ($this->input('grades', []) as $index => $grade) {
                if (empty($grade['subject_id'] ?? $defaultSubjectId)) {
                    $validator->errors()->add(
                        "grades.{$index}.subject_id",
                        'A subject is required for each grade.'
                    );
                }
            }
        });
    }
}
