<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use App\Models\GradeRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class GradeRuleController extends Controller
{
    public function index(): JsonResponse
    {
        $rules = GradeRule::query()
            ->orderByDesc('min_score')
            ->orderBy('grade')
            ->get();

        return response()->json($rules);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateRule($request);
        $this->ensureNoConflict($validated);

        $rule = GradeRule::create($validated);

        return response()->json($rule, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $rule = GradeRule::findOrFail($id);
        $validated = $this->validateRule($request);

        $this->ensureNoConflict($validated, $rule->id);

        $rule->update($validated);

        return response()->json($rule->fresh());
    }

    public function destroy(int $id): JsonResponse
    {
        GradeRule::findOrFail($id)->delete();

        return response()->json(['message' => 'Grading rule deleted.']);
    }

    private function validateRule(Request $request): array
    {
        $validated = $request->validate([
            'grade'       => ['required', 'string', 'max:5'],
            'label_km'    => ['required', 'string', 'max:255'],
            'min_score'   => ['required', 'numeric', 'between:0,100'],
            'max_score'   => ['required', 'numeric', 'between:0,100', 'gte:min_score'],
            'gpa_point'   => ['required', 'numeric', 'between:0,4'],
            'level_group' => ['required', 'in:all,lower_secondary,upper_secondary,diploma'],
            'is_active'   => ['required', 'boolean'],
        ]);

        $validated['grade'] = strtoupper(trim($validated['grade']));
        $validated['label_km'] = trim($validated['label_km']);
        $validated['min_score'] = (float) $validated['min_score'];
        $validated['max_score'] = (float) $validated['max_score'];
        $validated['gpa_point'] = (float) $validated['gpa_point'];

        return $validated;
    }

    private function ensureNoConflict(array $rule, ?int $exceptId = null): void
    {
        $duplicateGrade = GradeRule::query()
            ->when($exceptId, fn ($q) => $q->where('id', '!=', $exceptId))
            ->where('level_group', $rule['level_group'])
            ->whereRaw('UPPER(grade) = ?', [$rule['grade']])
            ->exists();

        if ($duplicateGrade) {
            throw ValidationException::withMessages([
                'grade' => ["Grade '{$rule['grade']}' already exists for this level group."],
            ]);
        }

        $overlappingScore = GradeRule::query()
            ->when($exceptId, fn ($q) => $q->where('id', '!=', $exceptId))
            ->where('level_group', $rule['level_group'])
            ->where(function ($q) use ($rule) {
                $q->where('min_score', '<=', $rule['max_score'])
                    ->where('max_score', '>=', $rule['min_score']);
            })
            ->exists();

        if ($overlappingScore) {
            throw ValidationException::withMessages([
                'min_score' => ['The score range overlaps an existing rule for this level group.'],
            ]);
        }
    }
}