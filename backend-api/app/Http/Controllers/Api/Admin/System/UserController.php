<?php

namespace App\Http\Controllers\Api\Admin\System;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'success'     => true,
                'total_users' => 0,
                'users'       => [],
                'data'        => [],
            ]);
        }

        $cols = Schema::getColumnListing('users');
        $desired = ['id', 'name', 'email', 'user_type', 'is_active', 'created_at'];
        $selectCols = array_values(array_intersect($desired, $cols));

        $query = User::query();
        if (!empty($selectCols)) {
            $query->select($selectCols);
        }

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search, $cols) {
                $first = true;
                foreach (['name', 'email', 'user_type'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}($col, 'like', "%{$search}%");
                        $first = false;
                    }
                }
            });
        }

        if ($request->filled('user_type') && in_array('user_type', $cols, true)) {
            $query->where('user_type', $request->input('user_type'));
        }

        if ($request->has('is_active') && $request->input('is_active') !== null && $request->input('is_active') !== '' && in_array('is_active', $cols, true)) {
            $query->where('is_active', filter_var($request->input('is_active'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? (bool) $request->input('is_active'));
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : ($cols[0] ?? 'id');
        $users = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'success'     => true,
            'total_users' => $users->count(),
            'users'       => $users,
            'data'        => $users,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង users',
            ], 500);
        }

        $cols = Schema::getColumnListing('users');
        $emailRule = 'required|string|email|max:255' . (in_array('email', $cols, true) ? '|unique:users,email' : '');

        $validated = $request->validate([
            'name'      => 'required|string|max:255',
            'email'     => $emailRule,
            'password'  => 'required|string|min:6',
            'user_type' => 'nullable|string|max:100',
            'is_active' => 'nullable|boolean',
        ]);

        $userType = $validated['user_type'] ?? null;
        $payload = [
            'name'      => $validated['name'],
            'email'     => $validated['email'],
            'password'  => Hash::make((string) $validated['password']),
            'user_type' => $userType,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : true,
        ];

        $insertData = array_intersect_key($payload, array_flip($cols));

        $user = DB::transaction(function () use ($insertData, $userType) {
            $created = User::create($insertData);

            if (!empty($userType) && method_exists($created, 'assignRole')) {
                try {
                    $created->assignRole($userType);
                } catch (\Throwable $e) {
                }
            }

            return $created;
        });

        return response()->json([
            'success' => true,
            'message' => 'បានបង្កើតគណនីអ្នកប្រើប្រាស់ដោយជោគជ័យ',
            'user'    => $user,
            'data'    => $user,
        ], 201);
    }

    public function show(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'user'    => $user,
            'data'    => $user,
        ]);
    }

    public function update(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        $cols = Schema::getColumnListing('users');
        $emailRules = ['sometimes', 'string', 'email', 'max:255'];
        if (in_array('email', $cols, true)) {
            $emailRules[] = Rule::unique('users', 'email')->ignore($user->id);
        }

        $validated = $request->validate([
            'name'      => 'sometimes|string|max:255',
            'email'     => $emailRules,
            'password'  => 'sometimes|string|min:6',
            'user_type' => 'nullable|string|max:100',
            'is_active' => 'sometimes|boolean',
        ]);

        if (array_key_exists('password', $validated)) {
            $validated['password'] = Hash::make((string) $validated['password']);
        }

        $updateData = array_intersect_key($validated, array_flip($cols));

        DB::transaction(function () use ($user, $updateData) {
            if (!empty($updateData)) {
                $user->update($updateData);
            }
        });

        $fresh = $user->fresh();

        return response()->json([
            'success' => true,
            'message' => 'បានកែប្រែព័ត៌មានអ្នកប្រើប្រាស់ដោយជោគជ័យ',
            'user'    => $fresh,
            'data'    => $fresh,
        ]);
    }

    public function destroy(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        DB::transaction(fn () => $user->delete());

        return response()->json([
            'success' => true,
            'message' => 'បានលុបគណនីអ្នកប្រើប្រាស់ដោយជោគជ័យ',
        ]);
    }

    public function toggleStatus(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញអ្នកប្រើប្រាស់',
            ], 404);
        }

        $cols = Schema::getColumnListing('users');
        if (!in_array('is_active', $cols, true)) {
            return response()->json([
                'success' => false,
                'message' => 'តារាង users មិនមាន column is_active',
            ], 422);
        }

        $user->is_active = !$user->is_active;
        DB::transaction(fn () => $user->save());

        $status = $user->is_active ? 'បានបើកដំណើរការ' : 'បានបិទ';

        return response()->json([
            'success'   => true,
            'message'   => "គណនី {$status}ដោយជោគជ័យ",
            'is_active' => (bool) $user->is_active,
        ]);
    }

    // Aliases for compatibility with *User method names
    public function users(Request $request): JsonResponse
    {
        return $this->index($request);
    }

    public function storeUser(Request $request): JsonResponse
    {
        return $this->store($request);
    }

    public function showUser(Request $request, int|string $id): JsonResponse
    {
        return $this->show($id);
    }

    public function updateUser(Request $request, int|string $id): JsonResponse
    {
        return $this->update($request, $id);
    }

    public function destroyUser(Request $request, int|string $id): JsonResponse
    {
        return $this->destroy($id);
    }

    public function toggleUserStatus(Request $request, int|string $id): JsonResponse
    {
        return $this->toggleStatus($id);
    }
}