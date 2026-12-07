<?php

namespace App\Http\Controllers\Api\Admin\System;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class RolePermissionController extends Controller
{
    public function roles(Request $request): JsonResponse
    {
        if (!Schema::hasTable('roles')) {
            return response()->json([
                'success' => true,
                'total'   => 0,
                'data'    => [],
            ]);
        }

        $roleCols = Schema::getColumnListing('roles');
        $query = DB::table('roles');

        if ($request->filled('search') && in_array('name', $roleCols, true)) {
            $query->where('name', 'like', '%' . (string) $request->input('search') . '%');
        }

        $orderCol = in_array('id', $roleCols, true) ? 'id' : $roleCols[0];
        $roles = $query->orderBy($orderCol)->get();

        $hasRolePermPivot = Schema::hasTable('role_has_permissions') && Schema::hasTable('permissions');
        $permCols = Schema::hasTable('permissions') ? Schema::getColumnListing('permissions') : [];

        $items = $roles->map(function ($role) use ($hasRolePermPivot, $permCols) {
            $permissions = [];
            if ($hasRolePermPivot && isset($role->id)) {
                $selectCols = ['permissions.id'];
                if (in_array('name', $permCols, true)) {
                    $selectCols[] = 'permissions.name';
                }
                if (in_array('guard_name', $permCols, true)) {
                    $selectCols[] = 'permissions.guard_name';
                }

                $permissions = DB::table('role_has_permissions')
                    ->join('permissions', 'permissions.id', '=', 'role_has_permissions.permission_id')
                    ->where('role_has_permissions.role_id', $role->id)
                    ->select($selectCols)
                    ->get()
                    ->toArray();
            }

            $arr = (array) $role;
            $arr['permissions'] = $permissions;

            return $arr;
        })->values();

        return response()->json([
            'success' => true,
            'total'   => $items->count(),
            'data'    => $items,
        ]);
    }

    public function storeRole(Request $request): JsonResponse
    {
        if (!Schema::hasTable('roles')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង roles',
            ], 500);
        }

        $roleCols = Schema::getColumnListing('roles');
        $nameRule = 'required|string|max:255' . (in_array('name', $roleCols, true) ? '|unique:roles,name' : '');

        $validated = $request->validate([
            'name'          => $nameRule,
            'guard_name'    => 'nullable|string|max:100',
            'description'   => 'nullable|string|max:500',
            'permissions'   => 'nullable|array',
            'permissions.*' => 'nullable',
        ]);

        $now = now();
        $payload = array_intersect_key([
            'name'        => $validated['name'],
            'guard_name'  => $validated['guard_name'] ?? 'api',
            'description' => $validated['description'] ?? null,
            'created_at'  => $now,
            'updated_at'  => $now,
        ], array_flip($roleCols));

        $roleId = DB::transaction(function () use ($validated, $payload) {
            $id = DB::table('roles')->insertGetId($payload);

            if (!empty($validated['permissions']) && is_array($validated['permissions'])) {
                $this->syncRolePermissions((int) $id, $validated['permissions']);
            }

            return (int) $id;
        });

        $record = DB::table('roles')->where('id', $roleId)->first();

        return response()->json([
            'success' => true,
            'message' => 'បានបង្កើតតួនាទី (Role) ដោយជោគជ័យ',
            'data'    => $record,
        ], 201);
    }

    public function updateRole(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('roles')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញតារាង roles',
            ], 404);
        }

        $role = DB::table('roles')->where('id', $id)->first();
        if (!$role) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញតួនាទី (Role)',
            ], 404);
        }

        $roleCols = Schema::getColumnListing('roles');
        $nameRules = ['sometimes', 'required', 'string', 'max:255'];
        if (in_array('name', $roleCols, true)) {
            $nameRules[] = Rule::unique('roles', 'name')->ignore($id);
        }

        $validated = $request->validate([
            'name'          => $nameRules,
            'guard_name'    => 'nullable|string|max:100',
            'description'   => 'nullable|string|max:500',
            'permissions'   => 'nullable|array',
            'permissions.*' => 'nullable',
        ]);

        $candidate = $validated;
        $candidate['updated_at'] = now();
        $updateData = array_intersect_key($candidate, array_flip($roleCols));

        DB::transaction(function () use ($id, $validated, $updateData) {
            if (!empty($updateData)) {
                DB::table('roles')->where('id', $id)->update($updateData);
            }

            if (array_key_exists('permissions', $validated) && is_array($validated['permissions'])) {
                $this->syncRolePermissions((int) $id, $validated['permissions']);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពតួនាទី (Role) ដោយជោគជ័យ',
            'data'    => DB::table('roles')->where('id', $id)->first(),
        ]);
    }

    public function destroyRole(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('roles')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញតួនាទី (Role)',
            ], 404);
        }

        $exists = DB::table('roles')->where('id', $id)->exists();
        if (!$exists) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញតួនាទី (Role)',
            ], 404);
        }

        DB::transaction(function () use ($id) {
            if (Schema::hasTable('role_has_permissions')) {
                DB::table('role_has_permissions')->where('role_id', $id)->delete();
            }
            if (Schema::hasTable('model_has_roles')) {
                DB::table('model_has_roles')->where('role_id', $id)->delete();
            }
            DB::table('roles')->where('id', $id)->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'បានលុបតួនាទី (Role) ដោយជោគជ័យ',
        ]);
    }

    public function permissions(Request $request): JsonResponse
    {
        if (!Schema::hasTable('permissions')) {
            return response()->json([
                'success' => true,
                'total'   => 0,
                'data'    => [],
            ]);
        }

        $cols = Schema::getColumnListing('permissions');
        $query = DB::table('permissions');

        if ($request->filled('search') && in_array('name', $cols, true)) {
            $query->where('name', 'like', '%' . (string) $request->input('search') . '%');
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $permissions = $query->orderBy($orderCol)->get();

        return response()->json([
            'success' => true,
            'total'   => $permissions->count(),
            'data'    => $permissions,
        ]);
    }

    public function storePermission(Request $request): JsonResponse
    {
        if (!Schema::hasTable('permissions')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង permissions',
            ], 500);
        }

        $cols = Schema::getColumnListing('permissions');
        $nameRule = 'required|string|max:255' . (in_array('name', $cols, true) ? '|unique:permissions,name' : '');

        $validated = $request->validate([
            'name'        => $nameRule,
            'guard_name'  => 'nullable|string|max:100',
            'description' => 'nullable|string|max:500',
        ]);

        $now = now();
        $payload = array_intersect_key([
            'name'        => $validated['name'],
            'guard_name'  => $validated['guard_name'] ?? 'api',
            'description' => $validated['description'] ?? null,
            'created_at'  => $now,
            'updated_at'  => $now,
        ], array_flip($cols));

        $id = DB::transaction(fn () => DB::table('permissions')->insertGetId($payload));

        return response()->json([
            'success' => true,
            'message' => 'បានបង្កើតសិទ្ធិអនុញ្ញាត (Permission) ដោយជោគជ័យ',
            'data'    => DB::table('permissions')->where('id', $id)->first(),
        ], 201);
    }

    public function updatePermission(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('permissions')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញតារាង permissions',
            ], 404);
        }

        $permission = DB::table('permissions')->where('id', $id)->first();
        if (!$permission) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញសិទ្ធិអនុញ្ញាត (Permission)',
            ], 404);
        }

        $cols = Schema::getColumnListing('permissions');
        $nameRules = ['sometimes', 'required', 'string', 'max:255'];
        if (in_array('name', $cols, true)) {
            $nameRules[] = Rule::unique('permissions', 'name')->ignore($id);
        }

        $validated = $request->validate([
            'name'        => $nameRules,
            'guard_name'  => 'nullable|string|max:100',
            'description' => 'nullable|string|max:500',
        ]);

        $validated['updated_at'] = now();
        $updateData = array_intersect_key($validated, array_flip($cols));

        DB::transaction(function () use ($id, $updateData) {
            if (!empty($updateData)) {
                DB::table('permissions')->where('id', $id)->update($updateData);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពសិទ្ធិអនុញ្ញាត (Permission) ដោយជោគជ័យ',
            'data'    => DB::table('permissions')->where('id', $id)->first(),
        ]);
    }

    public function destroyPermission(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('permissions')) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញសិទ្ធិអនុញ្ញាត (Permission)',
            ], 404);
        }

        $exists = DB::table('permissions')->where('id', $id)->exists();
        if (!$exists) {
            return response()->json([
                'success' => false,
                'message' => 'រកមិនឃើញសិទ្ធិអនុញ្ញាត (Permission)',
            ], 404);
        }

        DB::transaction(function () use ($id) {
            if (Schema::hasTable('role_has_permissions')) {
                DB::table('role_has_permissions')->where('permission_id', $id)->delete();
            }
            if (Schema::hasTable('model_has_permissions')) {
                DB::table('model_has_permissions')->where('permission_id', $id)->delete();
            }
            DB::table('permissions')->where('id', $id)->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'បានលុបសិទ្ធិអនុញ្ញាត (Permission) ដោយជោគជ័យ',
        ]);
    }

    /**
     * @param  array<int, mixed>  $permissionsInput
     */
    private function syncRolePermissions(int $roleId, array $permissionsInput): void
    {
        if (!Schema::hasTable('role_has_permissions') || !Schema::hasTable('permissions')) {
            return;
        }

        $pivotCols = Schema::getColumnListing('role_has_permissions');
        if (!in_array('role_id', $pivotCols, true) || !in_array('permission_id', $pivotCols, true)) {
            return;
        }

        $permCols = Schema::getColumnListing('permissions');
        $permissionIds = [];

        foreach ($permissionsInput as $item) {
            if (is_int($item) || (is_string($item) && ctype_digit($item))) {
                $pid = (int) $item;
                if (DB::table('permissions')->where('id', $pid)->exists()) {
                    $permissionIds[] = $pid;
                }
            } elseif (is_string($item) && trim($item) !== '' && in_array('name', $permCols, true)) {
                $pid = DB::table('permissions')->where('name', trim($item))->value('id');
                if ($pid) {
                    $permissionIds[] = (int) $pid;
                }
            }
        }

        $permissionIds = array_values(array_unique($permissionIds));

        DB::table('role_has_permissions')->where('role_id', $roleId)->delete();

        foreach ($permissionIds as $pid) {
            DB::table('role_has_permissions')->insert([
                'role_id'       => $roleId,
                'permission_id' => $pid,
            ]);
        }
    }
}