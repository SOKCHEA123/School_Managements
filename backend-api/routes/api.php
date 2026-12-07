<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StudentPortalController;

// Admin — Assessments
use App\Http\Controllers\Api\Admin\Assessments\GradeController;
use App\Http\Controllers\Api\Admin\Assessments\ExamController;
use App\Http\Controllers\Api\Admin\Assessments\TimetableController;
use App\Http\Controllers\Api\Admin\Assessments\GradeCalculationController;
use App\Http\Controllers\Api\Admin\Assessments\ReportCardController;

// Admin — Academic
use App\Http\Controllers\Api\Admin\Academic\GradeRuleController;
use App\Http\Controllers\Api\Admin\Academic\GradeLevelController;
use App\Http\Controllers\Api\Admin\Academic\SemesterController;
use App\Http\Controllers\Api\Admin\Academic\AcademicYearController;
use App\Http\Controllers\Api\Admin\Academic\SubjectController;
use App\Http\Controllers\Api\Admin\Academic\ClassroomController;
use App\Http\Controllers\Api\Admin\Academic\SectionController;

// Admin — People
use App\Http\Controllers\Api\Admin\People\StudentController;
use App\Http\Controllers\Api\Admin\People\ParentController;
use App\Http\Controllers\Api\Admin\People\TeacherController;
use App\Http\Controllers\Api\Admin\People\StaffController;

// Admin — Attendance
use App\Http\Controllers\Api\Admin\Attendance\StudentAttendanceController;
use App\Http\Controllers\Api\Admin\Attendance\TeacherAttendanceController;
use App\Http\Controllers\Api\Admin\Attendance\AttendancePermissionController;

// Admin — Reports & Dashboard
use App\Http\Controllers\Api\Admin\Reports\DashboardController;
use App\Http\Controllers\Api\Admin\Reports\ComprehensiveDashboardController;
use App\Http\Controllers\Api\Admin\Reports\ReportController;

// Admin — Communication
use App\Http\Controllers\Api\Admin\Communication\AnnouncementController;
use App\Http\Controllers\Api\Admin\Communication\EventController;
use App\Http\Controllers\Api\Admin\Communication\NotificationController;

// Admin — Finance
use App\Http\Controllers\Api\Admin\Finance\TuitionFeeController;
use App\Http\Controllers\Api\Admin\Finance\PaymentController;
use App\Http\Controllers\Api\Admin\Finance\IncomeController;
use App\Http\Controllers\Api\Admin\Finance\ExpenseController;
use App\Http\Controllers\Api\Admin\Finance\FinanceReportController;

// Admin — Services
use App\Http\Controllers\Api\Admin\Services\OperationsController;
use App\Http\Controllers\Api\Admin\Services\StudentServiceController;
use App\Http\Controllers\Api\Admin\Services\EnrollmentController;
use App\Http\Controllers\Api\Admin\Services\CertificateController;
use App\Http\Controllers\Api\Admin\Services\BookController;

// Admin — System
use App\Http\Controllers\Api\Admin\System\RolePermissionController;
use App\Http\Controllers\Api\Admin\System\SecurityLogController;
use App\Http\Controllers\Api\Admin\System\SystemSettingController;
use App\Http\Controllers\Api\Admin\System\UserController;

// ============================================================
// Auth Routes (Public)
// ============================================================
Route::post('/v1/auth/register', [AuthController::class, 'register']);
Route::post('/v1/auth/login',    [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/v1/auth/logout', [AuthController::class, 'logout']);
    Route::get('/v1/auth/me',      [AuthController::class, 'me']);

    // ============================================================
    // 1. FRONTEND-USER (Student Portal)
    // ============================================================
    Route::prefix('v1/portal')->group(function () {
        Route::get('/my-profile',    [StudentPortalController::class, 'getProfile']);
        Route::get('/my-grades',     [StudentPortalController::class, 'getGrades']);
        Route::get('/my-attendance', [StudentPortalController::class, 'getAttendance']);
        Route::get('/my-schedule',   [StudentPortalController::class, 'getSchedule']);
    });

    // ============================================================
    // 2. ADMIN & STAFF PORTAL — Full 12 Modules
    // ============================================================
    Route::prefix('v1/admin')->group(function () {

        // ================================================================
        // 1. DASHBOARD
        // ================================================================
        Route::get('/dashboard/overview',              [DashboardController::class, 'overview']);
        Route::get('/dashboard/student-statistics',    [DashboardController::class, 'studentStatistics']);
        Route::get('/dashboard/teacher-statistics',    [DashboardController::class, 'teacherStatistics']);
        Route::get('/dashboard/attendance-statistics', [DashboardController::class, 'attendanceStatistics']);
        Route::get('/dashboard/recent-activities',     [DashboardController::class, 'recentActivities']);
        Route::get('/dashboard/performance',           [DashboardController::class, 'performance']);

        Route::get('/comprehensive-dashboard',         [ComprehensiveDashboardController::class, 'index']);
        Route::get('/comprehensive-dashboard/finance', [ComprehensiveDashboardController::class, 'financeSummary']);

        // ================================================================
        // 2. ACADEMIC MANAGEMENT
        // ================================================================
        // --- Students ---
        Route::get('/students',                 [StudentController::class, 'index']);
        Route::post('/students',                [StudentController::class, 'store']);
        Route::get('/students/dropdown',        [StudentController::class, 'getDropdownList']);
        Route::get('/students/{id}',            [StudentController::class, 'show']);
        Route::put('/students/{id}',            [StudentController::class, 'update']);
        Route::patch('/students/{id}',          [StudentController::class, 'update']);
        Route::delete('/students/{id}',         [StudentController::class, 'destroy']);
        Route::get('/students/{id}/attendance', [StudentController::class, 'getAttendance']);
        Route::get('/students/{id}/grades',     [StudentController::class, 'getGrades']);
        Route::get('/students/{id}/schedule',   [StudentController::class, 'getSchedule']);

        // --- Teachers ---
        Route::get('/teachers',                       [TeacherController::class, 'index']);
        Route::post('/teachers',                      [TeacherController::class, 'store']);
        Route::get('/teachers/{id}',                  [TeacherController::class, 'show']);
        Route::put('/teachers/{id}',                  [TeacherController::class, 'update']);
        Route::patch('/teachers/{id}',                [TeacherController::class, 'update']);
        Route::delete('/teachers/{id}',               [TeacherController::class, 'destroy']);
        Route::post('/teachers/{id}/assign-homeroom', [TeacherController::class, 'assignHomeroom']);

        // --- Staff ---
        Route::get('/staff',         [StaffController::class, 'index']);
        Route::post('/staff',        [StaffController::class, 'store']);
        Route::get('/staff/{id}',    [StaffController::class, 'show']);
        Route::put('/staff/{id}',    [StaffController::class, 'update']);
        Route::delete('/staff/{id}', [StaffController::class, 'destroy']);

        // --- Parents ---
        Route::get('/parents',         [ParentController::class, 'parents']);
        Route::post('/parents',        [ParentController::class, 'storeParent']);
        Route::get('/parents/{id}',    [ParentController::class, 'showParent']);
        Route::put('/parents/{id}',    [ParentController::class, 'updateParent']);
        Route::delete('/parents/{id}', [ParentController::class, 'destroyParent']);

        // --- Student Enrollment ---
        Route::get('/enrollments',               [EnrollmentController::class, 'index']);
        Route::post('/enrollments',              [EnrollmentController::class, 'store']);
        Route::get('/enrollments/{id}',          [EnrollmentController::class, 'show']);
        Route::put('/enrollments/{id}',          [EnrollmentController::class, 'update']);
        Route::delete('/enrollments/{id}',       [EnrollmentController::class, 'destroy']);
        Route::post('/enrollments/{id}/approve', [EnrollmentController::class, 'approve']);

        // --- Classrooms & Grade Levels ---
        Route::get('/classrooms',          [ClassroomController::class, 'index']);
        Route::post('/classrooms',         [ClassroomController::class, 'store']);
        Route::get('/classrooms/dropdown', [ClassroomController::class, 'getDropdownList']);
        Route::get('/classrooms/{id}',     [ClassroomController::class, 'show']);
        Route::put('/classrooms/{id}',     [ClassroomController::class, 'update']);
        Route::delete('/classrooms/{id}',  [ClassroomController::class, 'destroy']);
        Route::get('/grade-levels/preset', [ClassroomController::class, 'gradeLevels']);

        Route::get('/grade-levels',          [GradeLevelController::class, 'index']);
        Route::post('/grade-levels',         [GradeLevelController::class, 'store']);
        Route::put('/grade-levels/{id}',     [GradeLevelController::class, 'update']);
        Route::delete('/grade-levels/{id}',  [GradeLevelController::class, 'destroy']);

        // --- Semester Settings ---
        Route::get('/semesters',      [SemesterController::class, 'index']);
        Route::put('/semesters/{id}', [SemesterController::class, 'update']);

        // --- Grading Scale Rules ---
        Route::get('/grading-rules',         [GradeRuleController::class, 'index']);
        Route::post('/grading-rules',        [GradeRuleController::class, 'store']);
        Route::put('/grading-rules/{id}',    [GradeRuleController::class, 'update']);
        Route::delete('/grading-rules/{id}', [GradeRuleController::class, 'destroy']);

        // --- Subjects ---
        Route::get('/subjects',         [SubjectController::class, 'index']);
        Route::post('/subjects',        [SubjectController::class, 'store']);
        Route::get('/subjects/{id}',    [SubjectController::class, 'show']);
        Route::put('/subjects/{id}',    [SubjectController::class, 'update']);
        Route::delete('/subjects/{id}', [SubjectController::class, 'destroy']);

        // --- Academic Years ---
        Route::get('/academic-years',         [AcademicYearController::class, 'index']);
        Route::post('/academic-years',        [AcademicYearController::class, 'store']);
        Route::get('/academic-years/{id}',    [AcademicYearController::class, 'show']);
        Route::put('/academic-years/{id}',    [AcademicYearController::class, 'update']);
        Route::delete('/academic-years/{id}', [AcademicYearController::class, 'destroy']);

        // --- Class Sections / Shifts ---
        Route::get('/sections',         [SectionController::class, 'index']);
        Route::post('/sections',        [SectionController::class, 'store']);
        Route::put('/sections/{id}',    [SectionController::class, 'update']);
        Route::delete('/sections/{id}', [SectionController::class, 'destroy']);

        // ================================================================
        // 3. ATTENDANCE MANAGEMENT
        // ================================================================
        // Student Attendance
        Route::get('/attendances',             [StudentAttendanceController::class, 'index']);
        Route::post('/attendances/batch',      [StudentAttendanceController::class, 'storeBatch']);
        Route::get('/attendances/summary',     [StudentAttendanceController::class, 'summary']);
        Route::get('/attendances/daily',       [StudentAttendanceController::class, 'daily']);
        Route::get('/attendances/monthly',     [StudentAttendanceController::class, 'monthly']);
        Route::get('/attendances/absent-late', [StudentAttendanceController::class, 'absentLateList']);
        Route::get('/attendances/{id}',        [StudentAttendanceController::class, 'show']);
        Route::put('/attendances/{id}',        [StudentAttendanceController::class, 'update']);
        Route::delete('/attendances/{id}',     [StudentAttendanceController::class, 'destroy']);

        // Teacher Attendance
        Route::get('/attendances/teachers',      [TeacherAttendanceController::class, 'index']);
        Route::post('/attendances/teachers',     [TeacherAttendanceController::class, 'store']);
        Route::put('/attendances/teachers/{id}', [TeacherAttendanceController::class, 'update']);

        // Attendance Permissions
        Route::get('/attendances/permissions',         [AttendancePermissionController::class, 'index']);
        Route::post('/attendances/permissions',        [AttendancePermissionController::class, 'store']);
        Route::put('/attendances/permissions/{id}',    [AttendancePermissionController::class, 'update']);
        Route::delete('/attendances/permissions/{id}', [AttendancePermissionController::class, 'destroy']);

        // ================================================================
        // 4. EXAMINATION & RESULTS
        // ================================================================
        Route::get('/exams',           [ExamController::class, 'index']);
        Route::post('/exams',          [ExamController::class, 'store']);
        Route::get('/exams/schedule',  [ExamController::class, 'schedules']);
        Route::post('/exams/schedule', [ExamController::class, 'storeSchedule']);
        Route::get('/exams/{id}',      [ExamController::class, 'show']);
        Route::put('/exams/{id}',      [ExamController::class, 'update']);
        Route::delete('/exams/{id}',   [ExamController::class, 'destroy']);

        Route::post('/exams/calculation', [GradeCalculationController::class, 'calculate']);
        Route::get('/exams/rankings',     [GradeCalculationController::class, 'rankings']);
        Route::get('/grades/rankings',    [GradeCalculationController::class, 'rankings']);

        Route::get('/exams/report-cards',      [ReportCardController::class, 'index']);
        Route::get('/exams/report-cards/{id}', [ReportCardController::class, 'showByStudent']);

        Route::get('/grades',         [GradeController::class, 'index']);
        Route::post('/grades/batch',  [GradeController::class, 'storeBatch']);
        Route::post('/grades/lock',   [GradeController::class, 'lockGrades']);
        Route::get('/grades/{id}',    [GradeController::class, 'show']);
        Route::put('/grades/{id}',    [GradeController::class, 'update']);
        Route::delete('/grades/{id}', [GradeController::class, 'destroy']);

        // ================================================================
        // 5. TIMETABLE MANAGEMENT
        // ================================================================
        Route::get('/timetables',         [TimetableController::class, 'index']);
        Route::post('/timetables',        [TimetableController::class, 'store']);
        Route::put('/timetables/{id}',    [TimetableController::class, 'update']);
        Route::delete('/timetables/{id}', [TimetableController::class, 'destroy']);
        Route::get('/timetable/class',    [TimetableController::class, 'index']);
        Route::get('/timetable/teacher',  [TimetableController::class, 'teacherTimetable']);
        Route::get('/timetable/rooms',    [TimetableController::class, 'roomSchedule']);
        Route::get('/timetable/exams',    [ExamController::class, 'schedules']);

        // ================================================================
        // 6. STUDENT SERVICES
        // ================================================================
        Route::get('/student-services',                      [StudentServiceController::class, 'studentServices']);
        Route::post('/student-services/promotion',           [StudentServiceController::class, 'promoteStudents']);
        Route::post('/student-services/transfer',            [StudentServiceController::class, 'storeTransfer']);
        Route::get('/student-services/transfers',            [StudentServiceController::class, 'transfers']);
        Route::put('/student-services/transfers/{id}',       [StudentServiceController::class, 'updateTransfer']);
        Route::delete('/student-services/transfers/{id}',    [StudentServiceController::class, 'destroyTransfer']);

        Route::get('/student-services/disciplines',          [StudentServiceController::class, 'disciplines']);
        Route::post('/student-services/disciplines',         [StudentServiceController::class, 'storeDiscipline']);
        Route::put('/student-services/disciplines/{id}',     [StudentServiceController::class, 'updateDiscipline']);
        Route::delete('/student-services/disciplines/{id}',  [StudentServiceController::class, 'destroyDiscipline']);

        Route::get('/student-services/certificates',         [CertificateController::class, 'index']);
        Route::post('/student-services/certificates',        [CertificateController::class, 'store']);
        Route::get('/student-services/certificates/{id}',    [CertificateController::class, 'show']);
        Route::put('/student-services/certificates/{id}',    [CertificateController::class, 'update']);
        Route::delete('/student-services/certificates/{id}', [CertificateController::class, 'destroy']);

        Route::get('/student-services/documents',            [StudentServiceController::class, 'documents']);
        Route::post('/student-services/documents',           [StudentServiceController::class, 'storeDocument']);
        Route::delete('/student-services/documents/{id}',    [StudentServiceController::class, 'destroyDocument']);

        // ================================================================
        // 7. FINANCE MANAGEMENT
        // ================================================================
        Route::get('/finance/fees',          [TuitionFeeController::class, 'fees']);
        Route::post('/finance/fees',         [TuitionFeeController::class, 'storeFee']);
        Route::put('/finance/fees/{id}',     [TuitionFeeController::class, 'updateFee']);
        Route::delete('/finance/fees/{id}',  [TuitionFeeController::class, 'destroyFee']);

        Route::get('/finance/payments',         [PaymentController::class, 'index']);
        Route::post('/finance/payments',        [PaymentController::class, 'store']);
        Route::get('/finance/payments/{id}',    [PaymentController::class, 'show']);
        Route::put('/finance/payments/{id}',    [PaymentController::class, 'update']);
        Route::delete('/finance/payments/{id}', [PaymentController::class, 'destroy']);

        Route::get('/finance/expenses',         [ExpenseController::class, 'index']);
        Route::post('/finance/expenses',        [ExpenseController::class, 'store']);
        Route::put('/finance/expenses/{id}',    [ExpenseController::class, 'update']);
        Route::delete('/finance/expenses/{id}', [ExpenseController::class, 'destroy']);

        Route::get('/finance/income',           [IncomeController::class, 'index']);
        Route::post('/finance/income',          [IncomeController::class, 'store']);
        Route::put('/finance/income/{id}',      [IncomeController::class, 'update']);
        Route::delete('/finance/income/{id}',   [IncomeController::class, 'destroy']);

        Route::get('/finance/reports',          [FinanceReportController::class, 'reports']);

        // ================================================================
        // 8. LIBRARY MANAGEMENT
        // ================================================================
        Route::get('/library',               [OperationsController::class, 'library']);
        Route::get('/library/books',         [BookController::class, 'index']);
        Route::post('/library/books',        [BookController::class, 'store']);
        Route::post('/library/borrow',       [OperationsController::class, 'borrowBook']);
        Route::get('/library/borrows',       [OperationsController::class, 'borrows']);
        Route::get('/library/overdue',       [OperationsController::class, 'overdueBooks']);
        Route::post('/library/return',       [OperationsController::class, 'returnBook']);
        Route::get('/library/books/{id}',    [BookController::class, 'show']);
        Route::put('/library/books/{id}',    [BookController::class, 'update']);
        Route::delete('/library/books/{id}', [BookController::class, 'destroy']);

        // ================================================================
        // 9. COMMUNICATION
        // ================================================================
        Route::get('/communication',                         [AnnouncementController::class, 'communication']);
        Route::get('/communication/announcements',           [AnnouncementController::class, 'announcements']);
        Route::post('/communication/announcements',          [AnnouncementController::class, 'storeAnnouncement']);
        Route::put('/communication/announcements/{id}/read', [AnnouncementController::class, 'markAnnouncementRead']);
        Route::get('/communication/announcements/{id}',      [AnnouncementController::class, 'showAnnouncement']);
        Route::put('/communication/announcements/{id}',      [AnnouncementController::class, 'updateAnnouncement']);
        Route::delete('/communication/announcements/{id}',   [AnnouncementController::class, 'destroyAnnouncement']);

        Route::get('/communication/notifications',           [NotificationController::class, 'notifications']);
        Route::post('/communication/notifications',          [NotificationController::class, 'storeNotification']);
        Route::put('/communication/notifications/{id}/read', [NotificationController::class, 'markNotificationRead']);

        Route::get('/communication/events',                  [EventController::class, 'schoolEvents']);
        Route::post('/communication/events',                 [EventController::class, 'storeEvent']);
        Route::put('/communication/events/{id}',             [EventController::class, 'updateEvent']);
        Route::delete('/communication/events/{id}',          [EventController::class, 'destroyEvent']);

        Route::get('/communication/calendar',                [EventController::class, 'academicCalendar']);
        Route::post('/communication/calendar',               [EventController::class, 'storeCalendarEvent']);
        Route::put('/communication/calendar/{id}',           [EventController::class, 'updateCalendarEvent']);
        Route::delete('/communication/calendar/{id}',        [EventController::class, 'destroyCalendarEvent']);

        // ================================================================
        // 10. REPORTS & ANALYTICS
        // ================================================================
        Route::get('/reports',                 [ReportController::class, 'reports']);
        Route::get('/reports/students',        [ReportController::class, 'studentReports']);
        Route::get('/reports/teachers',        [ReportController::class, 'teacherReports']);
        Route::get('/reports/attendance',      [ReportController::class, 'attendanceReports']);
        Route::get('/reports/exams',           [ReportController::class, 'examReports']);
        Route::get('/reports/finance',         [ReportController::class, 'finance']);
        Route::get('/reports/export',          [ReportController::class, 'exportReport']);
        Route::post('/reports/export',         [ReportController::class, 'exportReport']);
        Route::get('/reports/export/{format}', [ReportController::class, 'exportByFormat']);

        // ================================================================
        // 11. USER & SECURITY
        // ================================================================
        Route::get('/users',                    [UserController::class, 'users']);
        Route::post('/users',                   [UserController::class, 'storeUser']);
        Route::get('/users/{id}',               [UserController::class, 'showUser']);
        Route::put('/users/{id}',               [UserController::class, 'updateUser']);
        Route::patch('/users/{id}',             [UserController::class, 'updateUser']);
        Route::delete('/users/{id}',            [UserController::class, 'destroyUser']);
        Route::patch('/users/{id}/toggle',      [UserController::class, 'toggleUserStatus']);

        Route::get('/users-security',           [UserController::class, 'users']);
        Route::post('/users-security/users',    [UserController::class, 'storeUser']);

        Route::get('/roles',                    [RolePermissionController::class, 'roles']);
        Route::post('/roles',                   [RolePermissionController::class, 'storeRole']);
        Route::put('/roles/{id}',               [RolePermissionController::class, 'updateRole']);
        Route::delete('/roles/{id}',            [RolePermissionController::class, 'destroyRole']);

        Route::get('/permissions',              [RolePermissionController::class, 'permissions']);
        Route::post('/permissions',             [RolePermissionController::class, 'storePermission']);
        Route::put('/permissions/{id}',         [RolePermissionController::class, 'updatePermission']);
        Route::delete('/permissions/{id}',      [RolePermissionController::class, 'destroyPermission']);

        Route::get('/security/login-history',   [SecurityLogController::class, 'loginHistory']);
        Route::delete('/security/login-history',[SecurityLogController::class, 'clearLoginHistory']);
        Route::get('/security/activity-logs',   [SecurityLogController::class, 'activityLogs']);

        // ================================================================
        // 12. SYSTEM SETTINGS
        // ================================================================
        Route::get('/settings',                [SystemSettingController::class, 'settings']);
        Route::post('/settings',               [SystemSettingController::class, 'updateSettings']);
        Route::get('/settings/school-info',    [SystemSettingController::class, 'schoolInfo']);
        Route::put('/settings/school-info',    [SystemSettingController::class, 'updateSchoolInfo']);
        Route::get('/settings/branding',       [SystemSettingController::class, 'branding']);
        Route::put('/settings/branding',       [SystemSettingController::class, 'updateBranding']);
        Route::get('/settings/language',       [SystemSettingController::class, 'language']);
        Route::put('/settings/language',       [SystemSettingController::class, 'updateLanguage']);
        Route::get('/settings/academic',       [SystemSettingController::class, 'academicSettings']);
        Route::put('/settings/academic',       [SystemSettingController::class, 'updateAcademicSettings']);
        Route::post('/settings/backup',        [SystemSettingController::class, 'triggerBackup']);
        Route::get('/settings/backup/history', [SystemSettingController::class, 'backupHistory']);
        Route::get('/settings/profile',        [UserController::class, 'profileSettings']);
        Route::put('/settings/profile',        [UserController::class, 'updateProfile']);
        Route::put('/settings/password',       [UserController::class, 'changePassword']);
        Route::get('/school-profile',          [SystemSettingController::class, 'schoolInfo']);
    });
});