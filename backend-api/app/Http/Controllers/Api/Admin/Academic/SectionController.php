<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SectionController extends Controller
{
    public function index(): JsonResponse
    {
        // ប្រសិនបើមាន Model Section នៅក្នុង DB អាចដូរមក query ពី DB វិញបាន
        return response()->json([
            'shifts' => [],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'   => 'required|string|max:100',
            'time'   => 'required|string|max:50',
            'grades' => 'nullable|string|max:255',
        ]);

        return response()->json([
            'message' => 'បានបង្កើតវេនថ្មីដោយជោគជ័យ',
            'data'    => $validated,
        ], 201);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'name'   => 'sometimes|string|max:100',
            'time'   => 'sometimes|string|max:50',
            'grades' => 'nullable|string|max:255',
        ]);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពវេនដោយជោគជ័យ',
            'data'    => array_merge(['id' => $id], $validated),
        ]);
    }

    public function destroy($id): JsonResponse
    {
        return response()->json(['message' => 'បានលុបវេនដោយជោគជ័យ']);
    }
}