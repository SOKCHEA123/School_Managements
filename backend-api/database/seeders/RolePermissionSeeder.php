<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Permissions រៀបតាម API Routes (api/v1/admin/*, api/v1/auth/*, api/v1/portal/*)
        $apiPermissions = [
            // api/v1/auth/*
            'auth.me',

            // api/v1/admin/dashboard/*
            'dashboard.overview',
            'dashboard.student_statistics',
            'dashboard.teacher_statistics',
            'dashboard.attendance_statistics',
            'dashboard.performance',
            'dashboard.recent_activities',

            // api/v1/admin/users, /users-security, /roles, /permissions, /security/*, /settings/*
            'users.view', 'users.create', 'users.update', 'users.delete', 'users.toggle',
            'roles.view', 'roles.create', 'roles.update', 'roles.delete',
            'permissions.view', 'permissions.create', 'permissions.update', 'permissions.delete',
            'security.activity_logs.view',
            'security.login_history.view', 'security.login_history.clear',
            'settings.view', 'settings.update',
            'settings.academic.view', 'settings.academic.update',
            'settings.backup.trigger', 'settings.backup.history',
            'settings.branding.view', 'settings.branding.update',
            'settings.language.view', 'settings.language.update',
            'settings.password.update',
            'settings.profile.view', 'settings.profile.update',
            'settings.school_info.view', 'settings.school_info.update',

            // api/v1/admin/academic-years, /semesters, /grade-levels, /sections, /classrooms, /subjects, /school-profile
            'school_profile.view',
            'academic_years.view', 'academic_years.create', 'academic_years.update', 'academic_years.delete',
            'semesters.view', 'semesters.update',
            'grade_levels.view', 'grade_levels.create', 'grade_levels.update', 'grade_levels.delete',
            'sections.view', 'sections.create', 'sections.update', 'sections.delete',
            'classrooms.view', 'classrooms.create', 'classrooms.update', 'classrooms.delete',
            'subjects.view', 'subjects.create', 'subjects.update', 'subjects.delete',

            // api/v1/admin/students, /enrollments, /parents, /student-services/*
            'students.view', 'students.create', 'students.update', 'students.delete',
            'enrollments.view', 'enrollments.create', 'enrollments.update', 'enrollments.delete', 'enrollments.approve',
            'parents.view', 'parents.create', 'parents.update', 'parents.delete',
            'student_services.view',
            'certificates.view', 'certificates.create', 'certificates.update', 'certificates.delete',
            'disciplines.view', 'disciplines.create', 'disciplines.update', 'disciplines.delete',
            'documents.view', 'documents.create', 'documents.delete',
            'students.promote',
            'transfers.view', 'transfers.create', 'transfers.update', 'transfers.delete',

            // api/v1/admin/teachers
            'teachers.view', 'teachers.create', 'teachers.update', 'teachers.delete', 'teachers.assign_homeroom',

            // api/v1/admin/attendances/*
            'attendances.view', 'attendances.create', 'attendances.update', 'attendances.delete',
            'attendances.batch', 'attendances.daily', 'attendances.monthly', 'attendances.summary', 'attendances.absent_late',
            'attendances.permissions.view', 'attendances.permissions.create', 'attendances.permissions.update', 'attendances.permissions.delete',
            'attendances.teachers.view', 'attendances.teachers.create', 'attendances.teachers.update',

            // api/v1/admin/timetables, /timetable/*, /exams/*, /grades/*, /grading-rules
            'timetables.view', 'timetables.create', 'timetables.update', 'timetables.delete',
            'timetable.class', 'timetable.teacher', 'timetable.rooms', 'timetable.exams',
            'exams.view', 'exams.create', 'exams.update', 'exams.delete',
            'exams.schedule.view', 'exams.schedule.create',
            'exams.calculation', 'exams.rankings', 'exams.report_cards',
            'grades.view', 'grades.create', 'grades.update', 'grades.delete',
            'grades.batch', 'grades.lock', 'grades.rankings',
            'grading_rules.view', 'grading_rules.create', 'grading_rules.update', 'grading_rules.delete',

            // api/v1/admin/finance/*
            'finance.view',
            'finance.fees.view', 'finance.fees.create', 'finance.fees.update', 'finance.fees.delete',
            'finance.income.view', 'finance.income.create', 'finance.income.update', 'finance.income.delete',
            'finance.expenses.view', 'finance.expenses.create', 'finance.expenses.update', 'finance.expenses.delete',
            'finance.payments.view', 'finance.payments.create', 'finance.payments.update', 'finance.payments.delete',
            'finance.transactions.create',
            'finance.reports.view',

            // api/v1/admin/library/*
            'library.view',
            'library.books.view', 'library.books.create', 'library.books.update', 'library.books.delete',
            'library.borrow', 'library.return', 'library.borrows.view', 'library.overdue.view',

            // api/v1/admin/communication/*
            'communication.view',
            'announcements.view', 'announcements.create', 'announcements.update', 'announcements.delete', 'announcements.read',
            'events.view', 'events.create', 'events.update', 'events.delete',
            'calendar.view', 'calendar.create', 'calendar.update', 'calendar.delete',
            'notifications.view', 'notifications.create', 'notifications.read',

            // api/v1/admin/reports/*
            'reports.view',
            'reports.students', 'reports.teachers', 'reports.attendance', 'reports.exams', 'reports.finance',
            'reports.export',

            // api/v1/portal/*
            'portal.profile.view',
            'portal.attendance.view',
            'portal.grades.view',
        ];

        $allPermissions = collect($apiPermissions)->unique()->values();

        foreach ($allPermissions as $permName) {
            Permission::findOrCreate($permName, 'web');
        }

        // Permissions ផ្នែក Security / System Settings / Finance / Admin-only ដែលមិនចាប់បញ្ចូលទៅ ACADEMIC_STAFF
        $excludedFromAcademicStaff = [
            'users.create', 'users.update', 'users.delete', 'users.toggle',
            'roles.view', 'roles.create', 'roles.update', 'roles.delete',
            'permissions.view', 'permissions.create', 'permissions.update', 'permissions.delete',
            'security.activity_logs.view',
            'security.login_history.view', 'security.login_history.clear',
            'settings.view', 'settings.update',
            'settings.backup.trigger', 'settings.backup.history',
            'settings.branding.view', 'settings.branding.update',
            'settings.language.view', 'settings.language.update',
            'settings.school_info.view', 'settings.school_info.update',
            'finance.view',
            'finance.fees.view', 'finance.fees.create', 'finance.fees.update', 'finance.fees.delete',
            'finance.income.view', 'finance.income.create', 'finance.income.update', 'finance.income.delete',
            'finance.expenses.view', 'finance.expenses.create', 'finance.expenses.update', 'finance.expenses.delete',
            'finance.payments.view', 'finance.payments.create', 'finance.payments.update', 'finance.payments.delete',
            'finance.transactions.create',
            'finance.reports.view',
            'grades.lock',
            'attendances.teachers.create', 'attendances.teachers.update',
        ];

        $rolePermissions = [
            'ADMIN' => $allPermissions->all(),

            // ACADEMIC_STAFF ចាប់បញ្ចូលពី ADMIN ដោយដកផ្នែករសើប / Admin-only ចេញ
            'ACADEMIC_STAFF' => array_values(array_diff($allPermissions->all(), $excludedFromAcademicStaff)),

            'PRINCIPAL' => [
                'auth.me',
                'dashboard.overview', 'dashboard.student_statistics', 'dashboard.teacher_statistics',
                'dashboard.attendance_statistics', 'dashboard.performance', 'dashboard.recent_activities',
                'reports.view', 'reports.students', 'reports.teachers', 'reports.attendance',
                'reports.exams', 'reports.finance', 'reports.export',
                'school_profile.view', 'users.view',
                'students.view', 'enrollments.view', 'enrollments.approve',
                'teachers.view',
                'grades.view', 'grades.rankings', 'exams.report_cards', 'exams.rankings',
                'attendances.view', 'attendances.daily', 'attendances.monthly', 'attendances.summary',
                'attendances.teachers.view',
                'finance.view', 'finance.reports.view',
                'communication.view', 'announcements.view', 'announcements.create', 'announcements.update',
                'events.view', 'events.create', 'events.update', 'calendar.view',
            ],

            'VICE_PRINCIPAL' => [
                'auth.me',
                'dashboard.overview', 'dashboard.student_statistics', 'dashboard.attendance_statistics',
                'dashboard.performance', 'dashboard.recent_activities',
                'reports.view', 'reports.students', 'reports.attendance', 'reports.exams',
                'school_profile.view',
                'students.view', 'students.update', 'enrollments.view', 'enrollments.approve',
                'teachers.view',
                'grades.view', 'grades.rankings',
                'attendances.view', 'attendances.daily', 'attendances.monthly', 'attendances.summary', 'attendances.absent_late',
                'attendances.permissions.view', 'attendances.permissions.create', 'attendances.permissions.update',
                'disciplines.view', 'disciplines.create', 'disciplines.update',
                'communication.view', 'announcements.view', 'announcements.create',
                'events.view', 'events.create', 'calendar.view',
            ],

            'TEACHER' => [
                'auth.me',
                'dashboard.overview', 'dashboard.attendance_statistics', 'dashboard.recent_activities',
                'students.view',
                'timetable.teacher', 'timetable.class', 'timetables.view',
                'attendances.view', 'attendances.create', 'attendances.update', 'attendances.batch',
                'attendances.daily', 'attendances.summary', 'attendances.absent_late',
                'attendances.permissions.view', 'attendances.permissions.create', 'attendances.permissions.update',
                'grades.view', 'grades.create', 'grades.update', 'grades.batch', 'grades.rankings',
                'exams.view', 'exams.schedule.view', 'exams.rankings',
                'communication.view', 'notifications.view', 'notifications.create', 'notifications.read',
            ],

            'STUDENT' => [
                'auth.me',
                'portal.profile.view',
                'portal.attendance.view',
                'portal.grades.view',
            ],
        ];

        foreach ($rolePermissions as $roleName => $perms) {
            $role = Role::findByName($roleName, 'web');
            $role->syncPermissions($perms);
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->command->info('✅ Permissions synced from API routes & ACADEMIC_STAFF inherited from ADMIN!');
    }
}