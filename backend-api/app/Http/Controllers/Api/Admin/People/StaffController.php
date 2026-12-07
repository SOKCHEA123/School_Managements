<?php

namespace App\Http\Controllers\Api\Admin\People;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\People\StaffAccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StaffController extends Controller
{
    public function __construct(
        private readonly StaffAccountService $accountService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->role((string) $request->input('role'));
        }

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $perPage = max(1, min((int) $request->input('per_page', 15), 100));
        $staff = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $staff,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'position' => 'nullable|string',
            'role'     => 'nullable|string',
        ]);

        $role = $validated['role'] ?? null;
        unset($validated['role']);

        $staff = $this->accountService->createStaff($validated, $role);

        return response()->json([
            'success' => true,
            'message' => 'Staff created successfully',
            'data'    => $staff,
        ], 201);
    }

    public function show(int|string $id): JsonResponse
    {
        $staff = User::with('roles')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data'    => $staff,
        ]);
    }

    public function update(Request $request, int|string $id): JsonResponse
    {
        $staff = User::findOrFail($id);

        $validated = $request->validate([
            'name'     => 'sometimes|string|max:255',
            'email'    => ['sometimes', 'email', Rule::unique('users', 'email')->ignore($staff->id)],
            'password' => 'sometimes|string|min:6',
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'position' => 'nullable|string',
        ]);

        $updatedStaff = $this->accountService->updateStaff($staff, $validated);

        return response()->json([
            'success' => true,
            'message' => 'Staff updated successfully',
            'data'    => $updatedStaff,
        ]);
    }

    public function destroy(int|string $id): JsonResponse
    {
        $staff = User::findOrFail($id);
        $staff->delete();

        return response()->json([
            'success' => true,
            'message' => 'Staff deleted successfully',
        ]);
    }
}