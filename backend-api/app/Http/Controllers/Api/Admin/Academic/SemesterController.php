<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SemesterController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Semester::orderBy('code')->get());
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $semester = Semester::findOrFail($id);
        $validated = $request->validate([
            'name_km' => 'required|string|max:100',
            'name_en' => 'required|string|max:100',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'is_active' => 'required|boolean',
        ]);

        if (
            !empty($validated['start_date']) &&
            !empty($validated['end_date']) &&
            $validated['start_date'] > $validated['end_date']
        ) {
            abort(422, 'The semester start date must be before or equal to its end date.');
        }

        if (
            !$validated['is_active'] &&
            !Semester::where('id', '!=', $semester->id)->where('is_active', true)->exists()
        ) {
            abort(422, 'At least one semester must remain active.');
        }

        $validated['name_km'] = trim($validated['name_km']);
        $validated['name_en'] = trim($validated['name_en']);
        $semester->update($validated);

        return response()->json($semester->fresh());
    }
}
