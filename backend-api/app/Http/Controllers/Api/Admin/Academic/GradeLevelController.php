<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\GradeLevel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class GradeLevelController extends Controller
{
    public function index(): JsonResponse
    {
        $gradeLevels = GradeLevel::query()
            ->orderBy('level')
            ->get();

        return response()->json($gradeLevels);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateGradeLevel($request);

        try {
            $gradeLevel = GradeLevel::create($validated);

            return response()->json($gradeLevel, 201);
        } catch (\Throwable $e) {
            Log::error('GradeLevelController@store failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to create grade level.',
            ], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $gradeLevel = GradeLevel::findOrFail($id);
        $validated = $this->validateGradeLevel($request, $gradeLevel->id);

        $newLevel = (int) $validated['level'];
        $currentLevel = (int) $gradeLevel->level;

        if (
            $newLevel !== $currentLevel &&
            Classroom::where('grade_level', $currentLevel)->exists()
        ) {
            throw ValidationException::withMessages([
                'level' => ['This grade level is assigned to one or more classrooms and cannot be renumbered.'],
            ]);
        }

        try {
            $gradeLevel->update($validated);

            return response()->json($gradeLevel->fresh());
        } catch (\Throwable $e) {
            Log::error('GradeLevelController@update failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to update grade level.',
            ], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        $gradeLevel = GradeLevel::findOrFail($id);

        if (Classroom::where('grade_level', $gradeLevel->level)->exists()) {
            throw ValidationException::withMessages([
                'level' => ['This grade level is assigned to one or more classrooms and cannot be deleted.'],
            ]);
        }

        try {
            $gradeLevel->delete();

            return response()->json(['message' => 'Grade level deleted.']);
        } catch (\Throwable $e) {
            Log::error('GradeLevelController@destroy failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to delete grade level.',
            ], 500);
        }
    }

    private function validateGradeLevel(Request $request, ?int $ignoreId = null): array
    {
        $uniqueLevel = Rule::unique('grade_levels', 'level');
        if ($ignoreId !== null) {
            $uniqueLevel->ignore($ignoreId);
        }

        $validated = $request->validate([
            'level'       => ['required', 'integer', 'between:7,12', $uniqueLevel],
            'name_km'     => ['required', 'string', 'max:100'],
            'name_en'     => ['required', 'string', 'max:100'],
            'streams'     => ['required', 'array', 'min:1'],
            'streams.*'   => ['required', 'string', 'in:none,science,social_science'],
        ]);

        $validated['level'] = (int) $validated['level'];
        $validated['name_km'] = trim($validated['name_km']);
        $validated['name_en'] = trim($validated['name_en']);
        $validated['streams'] = array_values(array_unique($validated['streams']));

        return $validated;
    }
}