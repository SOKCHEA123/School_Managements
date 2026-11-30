<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\GradeLevel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class GradeLevelController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(GradeLevel::orderBy('level')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateGradeLevel($request);
        $gradeLevel = GradeLevel::create($validated);

        return response()->json($gradeLevel, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $gradeLevel = GradeLevel::findOrFail($id);
        $validated = $this->validateGradeLevel($request, $gradeLevel->id);

        if (
            isset($validated['level']) &&
            $validated['level'] !== $gradeLevel->level &&
            Classroom::where('grade_level', $gradeLevel->level)->exists()
        ) {
            abort(422, 'This grade level is assigned to one or more classrooms and cannot be renumbered.');
        }

        $gradeLevel->update($validated);

        return response()->json($gradeLevel->fresh());
    }

    public function destroy(int $id): JsonResponse
    {
        $gradeLevel = GradeLevel::findOrFail($id);

        if (Classroom::where('grade_level', $gradeLevel->level)->exists()) {
            abort(422, 'This grade level is assigned to one or more classrooms and cannot be deleted.');
        }

        $gradeLevel->delete();

        return response()->json(['message' => 'Grade level deleted.']);
    }

    private function validateGradeLevel(Request $request, ?int $ignoreId = null): array
    {
        $uniqueLevel = Rule::unique('grade_levels', 'level');
        if ($ignoreId !== null) {
            $uniqueLevel->ignore($ignoreId);
        }

        $validated = $request->validate([
            'level' => [
                'required',
                'integer',
                'between:7,12',
                $uniqueLevel,
            ],
            'name_km' => 'required|string|max:100',
            'name_en' => 'required|string|max:100',
            'streams' => 'required|array|min:1',
            'streams.*' => 'required|string|in:none,science,social_science',
        ]);

        $validated['name_km'] = trim($validated['name_km']);
        $validated['name_en'] = trim($validated['name_en']);
        $validated['streams'] = array_values(array_unique($validated['streams']));

        return $validated;
    }
}
