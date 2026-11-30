<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\GradeRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GradeRuleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(GradeRule::orderByDesc('min_score')->orderBy('grade')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateRule($request);
        $this->ensureNoOverlap($validated);

        return response()->json(GradeRule::create($validated), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $rule = GradeRule::findOrFail($id);
        $validated = $this->validateRule($request);
        $this->ensureNoOverlap($validated, $rule->id);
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
            'grade' => 'required|string|max:5',
            'label_km' => 'required|string|max:255',
            'min_score' => 'required|numeric|between:0,100',
            'max_score' => 'required|numeric|between:0,100|gte:min_score',
            'gpa_point' => 'required|numeric|between:0,4',
            'level_group' => 'required|in:all,lower_secondary,upper_secondary,diploma',
            'is_active' => 'required|boolean',
        ]);

        $validated['grade'] = strtoupper(trim($validated['grade']));
        $validated['label_km'] = trim($validated['label_km']);

        return $validated;
    }

    private function ensureNoOverlap(array $rule, ?int $exceptId = null): void
    {
        $query = GradeRule::query()
            ->when($exceptId, fn ($query) => $query->where('id', '!=', $exceptId))
            ->where('level_group', $rule['level_group'])
            ->where(function ($query) use ($rule) {
                $query->whereRaw('UPPER(grade) = ?', [$rule['grade']])
                    ->orWhereBetween('min_score', [$rule['min_score'], $rule['max_score']])
                    ->orWhereBetween('max_score', [$rule['min_score'], $rule['max_score']])
                    ->orWhere(function ($query) use ($rule) {
                        $query->where('min_score', '<=', $rule['min_score'])
                            ->where('max_score', '>=', $rule['max_score']);
                    });
            });

        if ($query->exists()) {
            abort(422, 'The score range overlaps an existing rule for this level group.');
        }
    }
}
