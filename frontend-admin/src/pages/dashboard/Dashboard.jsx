import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GraduationCap, Award, ClipboardCheck, Percent } from 'lucide-react';
import { dashboardService } from '../../services';
import { chartPalette } from './utils/chartPalette';
import { exportClassPerformance } from './utils/exportUtils';

import DashboardHeader from './components/DashboardHeader';
import KpiCards from './components/KpiCards';
import ResultDonut from './components/ResultDonut';
import SubjectBarChart from './components/SubjectBarChart';
import TopStudents from './components/TopStudents';
import ClassTable from './components/ClassTable';
import PassRateDonut from './components/PassRateDonut';
import MotivationCard from './components/MotivationCard';

const GRADE_LEVELS = [
  { value: '7', label: 'ថ្នាក់ទី ៧' },
  { value: '8', label: 'ថ្នាក់ទី ៨' },
  { value: '9', label: 'ថ្នាក់ទី ៩' },
  { value: '10', label: 'ថ្នាក់ទី ១០' },
  { value: '11', label: 'ថ្នាក់ទី ១១' },
  { value: '12', label: 'ថ្នាក់ទី ១២' },
];

const Dashboard = () => {
  const navigate = useNavigate();

  const [overview, setOverview] = useState({});
  const [performance, setPerformance] = useState({});
  const [academicYears, setAcademicYears] = useState([]);
  const [classrooms, setClassrooms] = useState([]);

  const [selectedYear, setSelectedYear] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('all');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboardData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        const params = {};
        if (selectedYear) params.academic_year_id = selectedYear;
        if (selectedTerm && selectedTerm !== 'all') params.term = selectedTerm;
        if (selectedGrade) params.grade_level = selectedGrade;
        if (selectedClassroom) params.classroom_id = selectedClassroom;

        const [overviewRes, perfRes] = await Promise.allSettled([
          dashboardService.getOverview(),
          dashboardService.getPerformance(params),
        ]);

        setApiError(overviewRes.status === 'rejected' && perfRes.status === 'rejected');

        if (overviewRes.status === 'fulfilled' && overviewRes.value) {
          const data = overviewRes.value?.data || overviewRes.value;
          setOverview(data?.summary || {});
        }

        if (perfRes.status === 'fulfilled' && perfRes.value) {
          const data = perfRes.value?.data || perfRes.value;
          setPerformance(data || {});
          if (Array.isArray(data?.academic_years) && data.academic_years.length > 0) {
            setAcademicYears(data.academic_years);
          }
          if (Array.isArray(data?.classrooms) && data.classrooms.length > 0) {
            setClassrooms(data.classrooms);
          }
        }

        setLastUpdated(new Date());
      } catch {
        setApiError(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedYear, selectedTerm, selectedGrade, selectedClassroom]
  );

  useEffect(() => {
    fetchDashboardData(false);
  }, [fetchDashboardData]);

  const hasActiveFilter = Boolean(
    selectedYear || selectedTerm !== 'all' || selectedGrade || selectedClassroom
  );

  const handleResetFilters = () => {
    setSelectedYear('');
    setSelectedTerm('all');
    setSelectedGrade('');
    setSelectedClassroom('');
  };

  const summary = performance?.summary || {};
  const totalStudents = summary.total_students ?? overview.total_students ?? 0;
  const gradedStudents = summary.graded_students ?? 0;
  const studentsPassed = summary.students_passed ?? 0;
  const passRate = summary.pass_rate ?? 0;
  const distinctions = summary.distinctions ?? 0;
  const distinctionRate = summary.distinction_rate ?? 0;
  const averageScore = summary.average_score ?? 0;
  const failRate = summary.fail_rate ?? 0;
  const attendanceRate = overview.attendance_rate ?? 0;

  const resultSummary =
    Array.isArray(performance?.result_summary) && performance.result_summary.length > 0
      ? performance.result_summary
      : [
          { key: 'distinction', label: 'និទ្ទេសល្អប្រសើរ (80-100)', count: 0, percent: 0, color: '#8b5cf6' },
          { key: 'credit', label: 'និទ្ទេសល្អ (60-79)', count: 0, percent: 0, color: '#10b981' },
          { key: 'pass', label: 'និទ្ទេសបង្គួរ (50-59)', count: 0, percent: 0, color: '#3b82f6' },
          { key: 'average', label: 'មធ្យម (40-49)', count: 0, percent: 0, color: '#f59e0b' },
          { key: 'fail', label: 'ធ្លាក់ (0-39)', count: 0, percent: 0, color: '#f43f5e' },
        ];

  const subjectAverages = Array.isArray(performance?.subject_averages)
    ? performance.subject_averages.map((s, idx) => ({
        ...s,
        color: chartPalette[idx % chartPalette.length],
        shortName:
          String(s.name || '')
            .replace(/\s*\(.*?\)\s*/g, '')
            .trim() ||
          s.code ||
          'មុខវិជ្ជា',
      }))
    : [];

  const topStudents = Array.isArray(performance?.top_students) ? performance.top_students : [];

  const filteredClassrooms = selectedGrade
    ? classrooms.filter((c) => String(c.grade_level) === String(selectedGrade))
    : classrooms;

  const classPerformance = Array.isArray(performance?.class_performance)
    ? performance.class_performance
        .filter((cls) => !selectedGrade || String(cls.grade_level) === String(selectedGrade))
        .map((cls, idx) => ({
          ...cls,
          color: chartPalette[idx % chartPalette.length],
        }))
    : [];

  const kpiCards = [
    {
      key: 'students',
      label: 'សិស្សសរុប',
      value: totalStudents.toLocaleString(),
      footer: `គ្រូ ${overview.total_teachers ?? 0} · ថ្នាក់ ${overview.total_classrooms ?? 0}`,
      icon: Users,
      badgeClass:
        'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20',
      valueClass: 'text-slate-900 dark:text-white',
      footerClass: 'text-blue-600 dark:text-blue-400',
      onClick: () => navigate('/students'),
    },
    {
      key: 'passed',
      label: 'សិស្សប្រឡងជាប់',
      value: studentsPassed.toLocaleString(),
      footer: `${passRate}% អត្រាជាប់`,
      icon: GraduationCap,
      badgeClass:
        'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20',
      valueClass: 'text-slate-900 dark:text-white',
      footerClass: 'text-emerald-600 dark:text-emerald-400',
      onClick: () => navigate('/exams?tab=ranking'),
    },
    {
      key: 'distinctions',
      label: 'និទ្ទេសល្អប្រសើរ',
      value: distinctions.toLocaleString(),
      footer: `${distinctionRate}% នៃសិស្សវាយតម្លៃ`,
      icon: Award,
      badgeClass:
        'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20',
      valueClass: 'text-slate-900 dark:text-white',
      footerClass: 'text-violet-600 dark:text-violet-400',
      onClick: () => navigate('/exams?tab=ranking'),
    },
    {
      key: 'average',
      label: 'មធ្យមភាគរួម',
      value: `${averageScore}%`,
      footer: `វត្តមានថ្ងៃនេះ ${attendanceRate}%`,
      icon: ClipboardCheck,
      badgeClass:
        'bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-100 dark:border-amber-500/20',
      valueClass: 'text-slate-900 dark:text-white',
      footerClass: 'text-amber-600 dark:text-amber-400',
      onClick: () => navigate('/exams?tab=enter-scores'),
    },
    {
      key: 'fail',
      label: 'អត្រាធ្លាក់',
      value: `${failRate}%`,
      footer: `បានវាយតម្លៃ ${gradedStudents} នាក់`,
      icon: Percent,
      badgeClass:
        'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20',
      valueClass: 'text-slate-900 dark:text-white',
      footerClass: 'text-rose-600 dark:text-rose-400',
      onClick: () => navigate('/exams?tab=calculation'),
    },
  ];

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 pb-6">
      {apiError && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
          ⚠️ ទិន្នន័យខ្លះមិនអាចទាញយកពី API បានទេ។ សូមពិនិត្យការតភ្ជាប់ ហើយផ្ទុកទំព័រឡើងវិញ។
        </div>
      )}

      <DashboardHeader
        academicYears={academicYears}
        classrooms={filteredClassrooms}
        gradeLevels={GRADE_LEVELS}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedTerm={selectedTerm}
        setSelectedTerm={setSelectedTerm}
        selectedGrade={selectedGrade}
        setSelectedGrade={setSelectedGrade}
        selectedClassroom={selectedClassroom}
        setSelectedClassroom={setSelectedClassroom}
        hasActiveFilter={hasActiveFilter}
        onReset={handleResetFilters}
        lastUpdated={lastUpdated}
        onRefresh={() => fetchDashboardData(true)}
        refreshing={refreshing}
        onExportExcel={() => exportClassPerformance(classPerformance, 'excel')}
        onExportPDF={() => exportClassPerformance(classPerformance, 'pdf')}
        onPrint={() => window.print()}
      />

      <KpiCards kpiCards={kpiCards} loading={loading} comparison={performance?.comparison} />

      {/* Middle: Donut + Bar + Top Students */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ResultDonut
          resultSummary={resultSummary}
          gradedStudents={gradedStudents}
          totalStudents={totalStudents}
        />
        <SubjectBarChart subjectAverages={subjectAverages} />
        <TopStudents topStudents={topStudents} />
      </div>

      {/* Bottom: Class Table + Pass Rate Donut & Motivation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ClassTable
          classPerformance={classPerformance}
          loading={loading}
          onViewDetails={() => navigate('/exams?tab=ranking')}
        />

        <div className="lg:col-span-4 flex flex-col gap-4">
          <PassRateDonut classPerformance={classPerformance} passRate={passRate} />
          <MotivationCard />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
