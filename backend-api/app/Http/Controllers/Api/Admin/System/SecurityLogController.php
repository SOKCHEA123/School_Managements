<?php

namespace App\Http\Controllers\Api\Admin\System;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SecurityLogController extends Controller
{
    private function resolveLoginTable(): ?string
    {
        foreach (['login_histories', 'login_logs', 'authentication_logs'] as $table) {
            if (Schema::hasTable($table)) {
                return $table;
            }
        }

        return null;
    }

    private function resolveActivityTable(): ?string
    {
        foreach (['activity_log', 'activity_logs', 'audit_logs'] as $table) {
            if (Schema::hasTable($table)) {
                return $table;
            }
        }

        return null;
    }

    public function loginHistory(Request $request): JsonResponse
    {
        $table = $this->resolveLoginTable();
        if (!$table) {
            return response()->json([
                'success' => true,
                'total'   => 0,
                'data'    => [],
            ]);
        }

        $cols = Schema::getColumnListing($table);
        $query = DB::table($table);

        if ($request->filled('search')) {
            $search = '%' . (string) $request->input('search') . '%';
            $query->where(function ($q) use ($search, $cols) {
                $first = true;
                foreach (['email', 'user_email', 'name', 'user_name', 'ip_address', 'user_agent', 'device'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}($col, 'like', $search);
                        $first = false;
                    }
                }
            });
        }

        if ($request->filled('status') && in_array('status', $cols, true)) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('user_id') && in_array('user_id', $cols, true)) {
            $query->where('user_id', $request->input('user_id'));
        }

        $orderCol = in_array('id', $cols, true)
            ? 'id'
            : (in_array('created_at', $cols, true) ? 'created_at' : $cols[0]);

        $perPage = max(1, min((int) $request->input('per_page', 20), 100));
        $paginated = $query->orderByDesc($orderCol)->paginate($perPage);

        return response()->json([
            'success' => true,
            'total'   => $paginated->total(),
            'data'    => $paginated->items(),
            'meta'    => [
                'current_page' => $paginated->currentPage(),
                'last_page'    => $paginated->lastPage(),
                'per_page'     => $paginated->perPage(),
                'total'        => $paginated->total(),
            ],
        ]);
    }

    public function clearLoginHistory(Request $request): JsonResponse
    {
        $table = $this->resolveLoginTable();
        if (!$table) {
            return response()->json([
                'success' => true,
                'message' => 'មិនមានប្រវត្តិចូលប្រើដើម្បីសម្អាតទេ',
                'deleted' => 0,
            ]);
        }

        $cols = Schema::getColumnListing($table);
        $deleted = DB::transaction(function () use ($request, $table, $cols) {
            $query = DB::table($table);

            if ($request->filled('older_than_days')) {
                $days = max(1, (int) $request->input('older_than_days'));
                $dateCol = in_array('created_at', $cols, true)
                    ? 'created_at'
                    : (in_array('logged_in_at', $cols, true) ? 'logged_in_at' : null);

                if ($dateCol) {
                    $query->where($dateCol, '<', now()->subDays($days));
                }
            }

            if ($request->filled('user_id') && in_array('user_id', $cols, true)) {
                $query->where('user_id', $request->input('user_id'));
            }

            return $query->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'បានសម្អាតប្រវត្តិចូលប្រើដោយជោគជ័យ',
            'deleted' => $deleted,
        ]);
    }

    public function activityLogs(Request $request): JsonResponse
    {
        $table = $this->resolveActivityTable();
        if (!$table) {
            return response()->json([
                'success' => true,
                'total'   => 0,
                'data'    => [],
            ]);
        }

        $cols = Schema::getColumnListing($table);
        $query = DB::table($table);

        if ($request->filled('search')) {
            $search = '%' . (string) $request->input('search') . '%';
            $query->where(function ($q) use ($search, $cols) {
                $first = true;
                foreach (['description', 'action', 'event', 'log_name', 'subject_type', 'ip_address'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}($col, 'like', $search);
                        $first = false;
                    }
                }
            });
        }

        if ($request->filled('log_name') && in_array('log_name', $cols, true)) {
            $query->where('log_name', $request->input('log_name'));
        }

        if ($request->filled('causer_id') && in_array('causer_id', $cols, true)) {
            $query->where('causer_id', $request->input('causer_id'));
        }

        if ($request->filled('user_id') && in_array('user_id', $cols, true)) {
            $query->where('user_id', $request->input('user_id'));
        }

        $orderCol = in_array('id', $cols, true)
            ? 'id'
            : (in_array('created_at', $cols, true) ? 'created_at' : $cols[0]);

        $perPage = max(1, min((int) $request->input('per_page', 20), 100));
        $paginated = $query->orderByDesc($orderCol)->paginate($perPage);

        return response()->json([
            'success' => true,
            'total'   => $paginated->total(),
            'data'    => $paginated->items(),
            'meta'    => [
                'current_page' => $paginated->currentPage(),
                'last_page'    => $paginated->lastPage(),
                'per_page'     => $paginated->perPage(),
                'total'        => $paginated->total(),
            ],
        ]);
    }
}