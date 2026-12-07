import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import Login from '../pages/auth/login/Login';
import Register from '../pages/auth/register/Register';
import Dashboard from '../pages/dashboard/pages/Dashboard';
import {
  AllStudents,
  EnrollmentsPage,
  ParentsPage,
  StudentCertificates,
  StudentDiscipline,
  StudentDocuments,
  StudentPromotion,
  StudentTransfer,
} from '../pages/management-student';
import { useApp } from '../context/AppContext';
import { TeacherAttendance, TeacherTimetable, Teachers } from '../pages/management-teacher';
import { ParentCommunicationPage } from '../pages/management-parent';
import { AcademicOptionsPage } from '../pages/management-academic';
import { Attendance } from '../pages/management-attendance';
import { Timetable } from '../pages/management-timetable';
import { EnterScores, Exams } from '../pages/management-exam';
import { Finance } from '../pages/management-finance';
import { Library } from '../pages/management-library';
import { Communication } from '../pages/management-communication';
import { Reports } from '../pages/management-report';
import { Security } from '../pages/management-security';
import { Settings } from '../pages/management-settings';
import { PersonalInfo, Profile, ChangePassword } from '../pages/profile';

// Injects the current admin language into module pages (KH / EN).
const LangRoutes = ({ component: Component }) => {
  const { lang } = useApp();
  return <Component lang={lang} />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/students" element={<AllStudents />} />
        <Route path="/students/all" element={<AllStudents />} />
        <Route path="/students/parents" element={<LangRoutes component={ParentsPage} />} />
        <Route path="/students/enrollment" element={<LangRoutes component={EnrollmentsPage} />} />
        <Route path="/students/promotion" element={<StudentPromotion />} />
        <Route path="/students/transfer" element={<StudentTransfer />} />
        <Route path="/students/discipline" element={<StudentDiscipline />} />
        <Route path="/students/certificates" element={<StudentCertificates />} />
        <Route path="/students/documents" element={<StudentDocuments />} />
        <Route path="/services" element={<StudentPromotion />} />

        <Route path="/teachers" element={<Teachers />} />
        <Route path="/teachers/all" element={<Teachers />} />
        <Route path="/teachers/attendance" element={<TeacherAttendance />} />
        <Route path="/teachers/timetable" element={<TeacherTimetable />} />

        <Route path="/parents" element={<LangRoutes component={ParentsPage} />} />
        <Route path="/parents/all" element={<LangRoutes component={ParentsPage} />} />
        <Route path="/parents/communication" element={<ParentCommunicationPage />} />

        <Route path="/academics" element={<AcademicOptionsPage />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/exams" element={<Exams />} />
        <Route path="/grades" element={<EnterScores />} />
        <Route path="/finance" element={<Finance />} />
        <Route path="/library" element={<Library />} />
        <Route path="/communication" element={<Communication />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/security" element={<Security />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<PersonalInfo />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default AppRoutes;
