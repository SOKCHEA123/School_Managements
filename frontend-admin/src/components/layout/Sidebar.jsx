import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  GraduationCap,
  CalendarCheck,
  Award,
  Calendar,
  DollarSign,
  BookOpen,
  Megaphone,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronDown,
  School,
  Users,
  UserCheck,
  Layers,
  Clock,
  FileSpreadsheet,
  AlertTriangle,
  FolderOpen,
  Receipt,
  FileText,
  Bell,
  Database,
  Globe,
  Printer,
  Sparkles,
  TrendingUp,
  ArrowRightLeft,
  ShieldAlert,
  CreditCard,
  TrendingDown,
  RotateCcw,
  BookMarked,
  KeyRound,
  History,
  Download,
  Building,
  Image,
  User,
  Calculator,
  Trophy,
  CheckCircle2,
  AlertCircle,
  DoorOpen,
  X,
  SlidersHorizontal,
  Sun,
  Shield,
  AlertOctagon,
} from 'lucide-react';

const isSubItemActive = (to, pathname, search) => {
  if (!to.includes('?')) {
    return pathname === to;
  }
  const [subPath, subQuery] = to.split('?');
  if (pathname !== subPath) return false;

  const currentParams = new URLSearchParams(search);
  const targetParams = new URLSearchParams(subQuery);

  for (const [key, value] of targetParams.entries()) {
    if (currentParams.get(key) !== value) return false;
  }
  return true;
};

const Sidebar = () => {
  const { isMobileSidebarOpen, setIsMobileSidebarOpen } = useApp();
  const { t } = useTranslation();
  const location = useLocation();

  const menuItems = useMemo(
    () => [
      {
        id: 'students',
        titleKey: 'sidebar.students.title',
        icon: Users,
        iconColor: 'text-cyan-400',
        activeColor: 'text-cyan-300',
        glow: 'drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]',
        tint: 'bg-cyan-500/20',
        hoverTint: 'group-hover:bg-cyan-500/20',
        basePath: '/students',
        subItems: [
          { labelKey: 'sidebar.students.all', to: '/students', icon: Users, subColor: 'text-cyan-400' },
          { labelKey: 'sidebar.students.parents', to: '/students/parents', icon: UserCheck, subColor: 'text-violet-400' },
          { labelKey: 'sidebar.students.enrollment', to: '/students/enrollment', icon: FileText, subColor: 'text-blue-400' },
          { labelKey: 'sidebar.students.promotion', to: '/students/promotion', icon: TrendingUp, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.students.transfer', to: '/students/transfer', icon: ArrowRightLeft, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.students.discipline', to: '/students/discipline', icon: ShieldAlert, subColor: 'text-rose-400' },
          { labelKey: 'sidebar.students.certificates', to: '/students/certificates', icon: Award, subColor: 'text-fuchsia-400' },
          { labelKey: 'sidebar.students.documents', to: '/students/documents', icon: FolderOpen, subColor: 'text-teal-400' },
        ],
      },
      {
        id: 'teachers',
        titleKey: 'sidebar.teachers.title',
        icon: GraduationCap,
        iconColor: 'text-emerald-400',
        activeColor: 'text-emerald-300',
        glow: 'drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]',
        tint: 'bg-emerald-500/20',
        hoverTint: 'group-hover:bg-emerald-500/20',
        basePath: '/teachers',
        subItems: [
          { labelKey: 'sidebar.teachers.list', to: '/teachers', icon: GraduationCap, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.teachers.attendance', to: '/teachers/attendance', icon: CheckCircle2, subColor: 'text-green-400' },
          { labelKey: 'sidebar.teachers.timetable', to: '/teachers/timetable', icon: Calendar, subColor: 'text-teal-400' },
        ],
      },
      {
        id: 'parents',
        titleKey: 'sidebar.parents.title',
        icon: UserCheck,
        iconColor: 'text-violet-400',
        activeColor: 'text-violet-300',
        glow: 'drop-shadow-[0_0_8px_rgba(167,139,250,0.9)]',
        tint: 'bg-violet-500/20',
        hoverTint: 'group-hover:bg-violet-500/20',
        basePath: '/parents',
        subItems: [
          { labelKey: 'sidebar.parents.list', to: '/parents', icon: UserCheck, subColor: 'text-violet-400' },
          { labelKey: 'sidebar.parents.communication', to: '/parents/communication', icon: Bell, subColor: 'text-fuchsia-400' },
        ],
      },
      {
        id: 'academic',
        titleKey: 'sidebar.academic.title',
        icon: School,
        iconColor: 'text-blue-400',
        activeColor: 'text-blue-300',
        glow: 'drop-shadow-[0_0_8px_rgba(96,165,250,0.9)]',
        tint: 'bg-blue-500/20',
        hoverTint: 'group-hover:bg-blue-500/20',
        basePath: '/academics',
        subItems: [
          { labelKey: 'sidebar.academic.academic_years', to: '/academics?tab=academic-years', icon: Calendar, subColor: 'text-indigo-400' },
          { labelKey: 'sidebar.academic.semesters', to: '/academics?tab=semesters', icon: Clock, subColor: 'text-sky-400' },
          { labelKey: 'sidebar.academic.grade_levels', to: '/academics?tab=grade-levels', icon: Layers, subColor: 'text-cyan-400' },
          { labelKey: 'sidebar.academic.classes', to: '/academics?tab=classes', icon: DoorOpen, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.academic.classrooms', to: '/academics?tab=classrooms', icon: School, subColor: 'text-blue-400' },
          { labelKey: 'sidebar.academic.subjects', to: '/academics?tab=subjects', icon: BookOpen, subColor: 'text-teal-400' },
          { labelKey: 'sidebar.academic.grading', to: '/academics?tab=grading', icon: SlidersHorizontal, subColor: 'text-fuchsia-400' },
          { labelKey: 'sidebar.academic.staff', to: '/academics?tab=staff', icon: Users, subColor: 'text-indigo-400' },
        ],
      },
      {
        id: 'attendance',
        titleKey: 'sidebar.attendance.title',
        icon: CalendarCheck,
        iconColor: 'text-orange-400',
        activeColor: 'text-orange-300',
        glow: 'drop-shadow-[0_0_8px_rgba(251,146,60,0.9)]',
        tint: 'bg-orange-500/20',
        hoverTint: 'group-hover:bg-orange-500/20',
        basePath: '/attendance',
        subItems: [
          { labelKey: 'sidebar.attendance.student', to: '/attendance?tab=student', icon: Users, subColor: 'text-cyan-400' },
          { labelKey: 'sidebar.attendance.teacher', to: '/attendance?tab=teacher', icon: GraduationCap, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.attendance.daily', to: '/attendance?tab=daily', icon: CalendarCheck, subColor: 'text-orange-400' },
          { labelKey: 'sidebar.attendance.monthly', to: '/attendance?tab=monthly', icon: FileSpreadsheet, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.attendance.reports', to: '/attendance?tab=reports', icon: FileSpreadsheet, subColor: 'text-indigo-400' },
          { labelKey: 'sidebar.attendance.absent_late', to: '/attendance?tab=absent-late', icon: AlertTriangle, subColor: 'text-rose-400' },
        ],
      },
      {
        id: 'timetables',
        titleKey: 'sidebar.timetables.title',
        icon: Calendar,
        iconColor: 'text-sky-400',
        activeColor: 'text-sky-300',
        glow: 'drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]',
        tint: 'bg-sky-500/20',
        hoverTint: 'group-hover:bg-sky-500/20',
        basePath: '/timetable',
        subItems: [
          { labelKey: 'sidebar.timetables.structure', to: '/timetable?tab=structure', icon: Clock, subColor: 'text-slate-400' },
          { labelKey: 'sidebar.timetables.class', to: '/timetable?tab=class', icon: Calendar, subColor: 'text-sky-400' },
          { labelKey: 'sidebar.timetables.teacher', to: '/timetable?tab=teacher', icon: GraduationCap, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.timetables.room', to: '/timetable?tab=room', icon: DoorOpen, subColor: 'text-blue-400' },
          { labelKey: 'sidebar.timetables.exam', to: '/timetable?tab=exam', icon: FileText, subColor: 'text-indigo-400' },
          { labelKey: 'sidebar.timetables.print', to: '/timetable?tab=print', icon: Printer, subColor: 'text-slate-400' },
        ],
      },
      {
        id: 'exams',
        titleKey: 'sidebar.exams.title',
        icon: Award,
        iconColor: 'text-amber-400',
        activeColor: 'text-amber-300',
        glow: 'drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]',
        tint: 'bg-amber-500/20',
        hoverTint: 'group-hover:bg-amber-500/20',
        basePath: '/exams',
        subItems: [
          { labelKey: 'sidebar.exams.manage', to: '/exams?tab=exams', icon: FileText, subColor: 'text-indigo-400' },
          { labelKey: 'sidebar.exams.schedule', to: '/exams?tab=schedule', icon: Calendar, subColor: 'text-sky-400' },
          { labelKey: 'sidebar.exams.enter_scores', to: '/exams?tab=enter-scores', icon: Calculator, subColor: 'text-teal-400' },
          { labelKey: 'sidebar.exams.calculation', to: '/exams?tab=calculation', icon: TrendingUp, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.exams.ranking', to: '/exams?tab=ranking', icon: Trophy, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.exams.report_cards', to: '/exams?tab=report-cards', icon: Award, subColor: 'text-orange-400' },
        ],
      },
      {
        id: 'finance',
        titleKey: 'sidebar.finance.title',
        icon: DollarSign,
        iconColor: 'text-lime-400',
        activeColor: 'text-lime-300',
        glow: 'drop-shadow-[0_0_8px_rgba(163,230,53,0.9)]',
        tint: 'bg-lime-500/20',
        hoverTint: 'group-hover:bg-lime-500/20',
        basePath: '/finance',
        subItems: [
          { labelKey: 'sidebar.finance.fees', to: '/finance?tab=fees', icon: CreditCard, subColor: 'text-lime-400' },
          { labelKey: 'sidebar.finance.payments', to: '/finance?tab=payments', icon: Receipt, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.finance.expenses', to: '/finance?tab=expenses', icon: TrendingDown, subColor: 'text-rose-400' },
          { labelKey: 'sidebar.finance.income', to: '/finance?tab=income', icon: TrendingUp, subColor: 'text-green-400' },
          { labelKey: 'sidebar.finance.reports', to: '/finance?tab=reports', icon: FileText, subColor: 'text-teal-400' },
        ],
      },
      {
        id: 'library',
        titleKey: 'sidebar.library.title',
        icon: BookOpen,
        iconColor: 'text-orange-400',
        activeColor: 'text-orange-300',
        glow: 'drop-shadow-[0_0_8px_rgba(251,146,60,0.9)]',
        tint: 'bg-orange-500/20',
        hoverTint: 'group-hover:bg-orange-500/20',
        basePath: '/library',
        subItems: [
          { labelKey: 'sidebar.library.books', to: '/library?tab=books', icon: BookOpen, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.library.borrow', to: '/library?tab=borrow', icon: BookMarked, subColor: 'text-orange-400' },
          { labelKey: 'sidebar.library.return', to: '/library?tab=return', icon: RotateCcw, subColor: 'text-teal-400' },
          { labelKey: 'sidebar.library.overdue', to: '/library?tab=overdue', icon: AlertCircle, subColor: 'text-rose-400' },
        ],
      },
      {
        id: 'communication',
        titleKey: 'sidebar.communication.title',
        icon: Megaphone,
        iconColor: 'text-pink-400',
        activeColor: 'text-pink-300',
        glow: 'drop-shadow-[0_0_8px_rgba(244,114,182,0.9)]',
        tint: 'bg-pink-500/20',
        hoverTint: 'group-hover:bg-pink-500/20',
        basePath: '/communication',
        subItems: [
          { labelKey: 'sidebar.communication.announcements', to: '/communication?tab=announcements', icon: Megaphone, subColor: 'text-pink-400' },
          { labelKey: 'sidebar.communication.notifications', to: '/communication?tab=notifications', icon: Bell, subColor: 'text-rose-400' },
          { labelKey: 'sidebar.communication.events', to: '/communication?tab=events', icon: Sparkles, subColor: 'text-fuchsia-400' },
          { labelKey: 'sidebar.communication.calendar', to: '/communication?tab=calendar', icon: Calendar, subColor: 'text-violet-400' },
        ],
      },
      {
        id: 'reports',
        titleKey: 'sidebar.reports.title',
        icon: BarChart3,
        iconColor: 'text-indigo-400',
        activeColor: 'text-indigo-300',
        glow: 'drop-shadow-[0_0_8px_rgba(129,140,248,0.9)]',
        tint: 'bg-indigo-500/20',
        hoverTint: 'group-hover:bg-indigo-500/20',
        basePath: '/reports',
        subItems: [
          { labelKey: 'sidebar.reports.students', to: '/reports?tab=students', icon: Users, subColor: 'text-cyan-400' },
          { labelKey: 'sidebar.reports.teachers', to: '/reports?tab=teachers', icon: GraduationCap, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.reports.attendance', to: '/reports?tab=attendance', icon: CalendarCheck, subColor: 'text-orange-400' },
          { labelKey: 'sidebar.reports.exams', to: '/reports?tab=exams', icon: Award, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.reports.finance', to: '/reports?tab=finance', icon: DollarSign, subColor: 'text-lime-400' },
          { labelKey: 'sidebar.reports.export', to: '/reports?tab=export', icon: Download, subColor: 'text-violet-400' },
        ],
      },
      {
        id: 'security',
        titleKey: 'sidebar.security.title',
        icon: ShieldCheck,
        iconColor: 'text-rose-400',
        activeColor: 'text-rose-300',
        glow: 'drop-shadow-[0_0_8px_rgba(251,113,133,0.9)]',
        tint: 'bg-rose-500/20',
        hoverTint: 'group-hover:bg-rose-500/20',
        basePath: '/security',
        subItems: [
          { labelKey: 'sidebar.security.users', to: '/security?tab=users', icon: Users, subColor: 'text-cyan-400' },
          { labelKey: 'sidebar.security.roles', to: '/security?tab=roles', icon: ShieldCheck, subColor: 'text-rose-400' },
          { labelKey: 'sidebar.security.permissions', to: '/security?tab=permissions', icon: KeyRound, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.security.history', to: '/security?tab=history', icon: History, subColor: 'text-slate-400' },
          { labelKey: 'sidebar.security.logs', to: '/security?tab=logs', icon: Clock, subColor: 'text-slate-400' },
        ],
      },
      {
        id: 'settings',
        titleKey: 'sidebar.settings.title',
        icon: Settings,
        iconColor: 'text-slate-300',
        activeColor: 'text-white',
        glow: 'drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]',
        tint: 'bg-slate-500/30',
        hoverTint: 'group-hover:bg-slate-500/30',
        basePath: '/settings',
        subItems: [
          { labelKey: 'sidebar.settings.info', to: '/settings?tab=info', icon: Building, subColor: 'text-slate-400' },
          { labelKey: 'sidebar.settings.branding', to: '/settings?tab=branding', icon: Image, subColor: 'text-violet-400' },
          { labelKey: 'sidebar.settings.language', to: '/settings?tab=language', icon: Globe, subColor: 'text-cyan-400' },
          { labelKey: 'sidebar.settings.academic', to: '/settings?tab=academic', icon: BookOpen, subColor: 'text-amber-400' },
          { labelKey: 'sidebar.settings.theme', to: '/settings?tab=theme', icon: Sun, subColor: 'text-yellow-400' },
          { labelKey: 'sidebar.settings.notifications', to: '/settings?tab=notifications', icon: Bell, subColor: 'text-blue-400' },
          { labelKey: 'sidebar.settings.security', to: '/settings?tab=security', icon: Shield, subColor: 'text-emerald-400' },
          { labelKey: 'sidebar.settings.backup', to: '/settings?tab=backup', icon: Database, subColor: 'text-indigo-400' },
          { labelKey: 'sidebar.settings.profile', to: '/settings?tab=profile', icon: User, subColor: 'text-teal-400' },
          { labelKey: 'sidebar.settings.danger', to: '/settings?tab=danger', icon: AlertOctagon, subColor: 'text-rose-500' },
        ],
      },
    ],
    []
  );

  const findMatchingSectionId = useCallback(
    (pathname, search) => {
      const found = menuItems.find(
        (m) =>
          pathname === m.basePath ||
          (m.basePath !== '/dashboard' && pathname.startsWith(m.basePath + '/')) ||
          m.subItems.some((s) => isSubItemActive(s.to, pathname, search))
      );
      return found ? found.id : null;
    },
    [menuItems]
  );

  const [openSection, setOpenSection] = useState(() =>
    findMatchingSectionId(location.pathname, location.search)
  );

  useEffect(() => {
    const matched = findMatchingSectionId(location.pathname, location.search);
    if (matched) setOpenSection(matched);
  }, [location.pathname, location.search, findMatchingSectionId]);

  const toggleSection = (id) =>
    setOpenSection((prev) => (prev === id ? null : id));

  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

  return (
    <aside
      className={`w-[260px] min-w-[260px] h-screen bg-[#1e223c] border-r border-[#2d3357] flex flex-col shrink-0 select-none font-sans fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:transition-none lg:relative lg:translate-x-0 lg:z-auto ${
        isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* ═══════════ Brand Header ═══════════ */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#2d3357]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#252a4a] flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src="/Logo.png"
              alt="School Logo"
              className="w-full h-full object-contain p-1"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) {
                  e.currentTarget.nextElementSibling.style.display = 'flex';
                }
              }}
            />
            <div className="hidden w-full h-full items-center justify-center text-slate-400">
              <School className="w-4 h-4" strokeWidth={1.75} />
            </div>
          </div>
          <div className="min-w-0 flex flex-col justify-center">
            <span className="text-[14px] font-bold text-slate-100 truncate leading-snug font-khmer">
              {t('school_name')}
            </span>
            <span className="text-[11.5px] text-slate-400 truncate leading-normal mt-0.5 font-khmer">
              {t('school_management_system')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={closeMobileSidebar}
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#252a4a] shrink-0"
          title="បិទ Menu"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* ═══════════ Navigation ═══════════ */}
      <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-0.5 scrollbar-thin scrollbar-thumb-[#2d3357] scrollbar-track-transparent">
        {/* ─── Dashboard ─── */}
        <NavLink
          to="/dashboard"
          onClick={closeMobileSidebar}
          className={({ isActive }) =>
            `group w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium ${
              isActive
                ? 'bg-blue-600/20 text-blue-200 shadow-[0_0_0_1px_rgba(59,130,246,0.4)]'
                : 'text-slate-300 hover:bg-[#2a3050] hover:text-slate-100'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <LayoutDashboard
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive
                    ? 'text-blue-300 drop-shadow-[0_0_10px_rgba(96,165,250,0.9)]'
                    : 'text-blue-400 group-hover:text-blue-300 drop-shadow-[0_0_6px_rgba(96,165,250,0.6)]'
                }`}
                strokeWidth={2}
              />
              <span className="truncate font-khmer">{t('sidebar.dashboard')}</span>
            </>
          )}
        </NavLink>

        <div className="my-1.5 border-t border-[#2d3357]" />

        {/* ─── Menu Sections ─── */}
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isOpen = openSection === item.id;
          const isCategoryActive =
            location.pathname === item.basePath ||
            (item.basePath !== '/dashboard' &&
              location.pathname.startsWith(item.basePath + '/')) ||
            item.subItems.some((s) =>
              isSubItemActive(s.to, location.pathname, location.search)
            );

          return (
            <div key={item.id}>
              {/* Parent Button */}
              <button
                type="button"
                onClick={() => toggleSection(item.id)}
                aria-expanded={isOpen}
                aria-controls={`sidebar-${item.id}-submenu`}
                className={`group w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-[13px] font-medium transition-colors ${
                  isOpen
                    ? 'bg-[#2a3050] text-slate-100'
                    : isCategoryActive
                    ? 'bg-[#2a3050]/80 text-slate-100'
                    : 'text-slate-300 hover:bg-[#2a3050] hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`relative flex items-center justify-center w-6 h-6 rounded-md shrink-0 transition-all duration-200 ${
                      isOpen || isCategoryActive
                        ? `${item.tint} ring-1 ring-white/10`
                        : `bg-transparent ${item.hoverTint}`
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] transition-all ${
                        isOpen || isCategoryActive
                          ? `${item.iconColor} brightness-125 ${item.glow}`
                          : `${item.iconColor} saturate-150 drop-shadow-[0_0_5px_currentColor] group-hover:brightness-125`
                      }`}
                      strokeWidth={2}
                    />
                  </span>
                  <span className="truncate font-khmer">
                    {t(item.titleKey)}
                  </span>
                </div>
                <span className="flex items-center gap-1.5 shrink-0">
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isOpen
                        ? 'rotate-180 text-slate-300'
                        : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                    strokeWidth={2}
                  />
                </span>
              </button>

              {/* Sub Items */}
              <div
                id={`sidebar-${item.id}-submenu`}
                className={`grid ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                } transition-all duration-200`}
              >
                <div className="overflow-hidden">
                  <div className="ml-4 pl-2 border-l border-[#2d3357] space-y-0.5 py-1.5 mt-0.5">
                    {item.subItems.map((sub) => {
                      const SubIcon = sub.icon || Clock;
                      const active = isSubItemActive(
                        sub.to,
                        location.pathname,
                        location.search
                      );

                      return (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          onClick={closeMobileSidebar}
                          className={`group/sub relative flex min-h-9 items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-all duration-150 ${
                            active
                              ? 'bg-blue-600/25 text-blue-100 font-semibold ring-1 ring-inset ring-blue-400/25 shadow-sm'
                              : 'text-slate-400 hover:text-slate-100 hover:bg-[#2a3050]/80'
                          }`}
                        >
                          <SubIcon
                            className={`w-4 h-4 shrink-0 transition-all saturate-150 ${sub.subColor} ${
                              active
                                ? 'brightness-125 drop-shadow-[0_0_6px_currentColor]'
                                : 'drop-shadow-[0_0_3px_currentColor] group-hover/sub:brightness-125'
                            }`}
                            strokeWidth={2}
                          />
                          <span className="min-w-0 flex-1 truncate font-khmer">
                            {t(sub.labelKey)}
                          </span>
                          {active && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300 shadow-[0_0_6px_rgba(147,197,253,0.85)]" />
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* ═══════════ Footer ═══════════ */}
      <div className="px-3 py-3 border-t border-[#2d3357]">
        <div className="text-[12px] text-center leading-relaxed">
          <div className="font-semibold text-slate-400 font-poppins tracking-wider">
            v19.3.0
          </div>
          <div className="text-slate-500 mt-1 font-khmer">
            {t('developed_by')}{' '}
            <span className="font-poppins font-medium text-slate-400">
              Mao Sokchea
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;