import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  School,
  CalendarCheck,
  Plus,
  ArrowUpRight,
  Clock,
  Megaphone,
  TrendingUp,
  LayoutDashboard,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { dashboardService } from '../../services';

// Explicit color maps so Tailwind can detect classes at build time
const COLORS = {
  emerald: {
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    border: 'border-emerald-100 dark:border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  blue: {
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    border: 'border-blue-100 dark:border-blue-500/20',
    dot: 'bg-blue-500',
  },
  violet: {
    text: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-500/10',
    border: 'border-violet-100 dark:border-violet-500/20',
    dot: 'bg-violet-500',
  },
  amber: {
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    border: 'border-amber-100 dark:border-amber-500/20',
    dot: 'bg-amber-500',
  },
  rose: {
    text: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-500/10',
    border: 'border-rose-100 dark:border-rose-500/20',
    dot: 'bg-rose-500',
  },
  slate: {
    text: 'text-slate-600 dark:text-slate-400',
    bg: 'bg-slate-50 dark:bg-slate-500/10',
    border: 'border-slate-200 dark:border-slate-700',
    dot: 'bg-slate-500',
  },
};

// កាតស្ទើរដូច StudentStatsCards
const cardClass =
  'bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200';
const sectionTitleClass = 'text-[15px] font-bold text-slate-900 dark:text-white';

const Dashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({});
  const [studentStats, setStudentStats] = useState({});
  const [teacherStats, setTeacherStats] = useState({});
  const [growthData, setGrowthData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [overviewRes, studentRes, teacherRes, attendanceRes, activitiesRes] =
          await Promise.allSettled([
            dashboardService.getOverview(),
            dashboardService.getStudentStatistics(),
            dashboardService.getTeacherStatistics(),
            dashboardService.getAttendanceStatistics(),
            dashboardService.getRecentActivities(),
          ]);
        setApiError(
          [overviewRes, studentRes, teacherRes, attendanceRes, activitiesRes].some(
            (result) => result.status === 'rejected'
          )
        );

        if (overviewRes.status === 'fulfilled' && overviewRes.value) {
          const overview = overviewRes.value?.data || overviewRes.value;
          setStats(overview?.summary || {});
          setGrowthData(
            Array.isArray(overview?.chart_student_growth) ? overview.chart_student_growth : []
          );
        }

        if (studentRes.status === 'fulfilled' && studentRes.value) {
          setStudentStats(studentRes.value?.data || studentRes.value);
        }

        if (teacherRes.status === 'fulfilled' && teacherRes.value) {
          setTeacherStats(teacherRes.value?.data || teacherRes.value);
        }

        if (attendanceRes.status === 'fulfilled' && attendanceRes.value) {
          const attendance = attendanceRes.value?.data || attendanceRes.value;
          setStats((prev) => ({
            ...prev,
            attendance_rate: attendance.average_rate ?? prev.attendance_rate ?? 0,
            today_present: attendance.present_count ?? prev.today_present ?? 0,
            today_absent: attendance.absent_count ?? prev.today_absent ?? 0,
            today_permission: attendance.permission_count ?? prev.today_permission ?? 0,
            today_late: attendance.late_count ?? prev.today_late ?? 0,
          }));
        }

        if (activitiesRes.status === 'fulfilled' && activitiesRes.value) {
          const actData = activitiesRes.value?.data || activitiesRes.value;
          const activities = Array.isArray(actData) ? actData : actData?.activities || [];
          setRecentActivities(activities.slice(0, 5));
        }
      } catch {
        // Safe fallback
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  let user = null;
  try {
    const saved = localStorage.getItem('user');
    if (saved) user = JSON.parse(saved);
  } catch {
    user = null;
  }

  const statCards = [
    {
      label: 'សិស្សសរុប',
      value: stats.total_students ?? studentStats.total_students ?? 0,
      icon: Users,
      color: 'blue',
    },
    {
      label: 'គ្រូបង្រៀន',
      value: stats.total_teachers ?? teacherStats.total_teachers ?? 0,
      icon: GraduationCap,
      color: 'violet',
    },
    {
      label: 'ថ្នាក់រៀន',
      value: stats.total_classrooms ?? 0,
      icon: School,
      color: 'amber',
    },
    {
      label: 'អត្រាវត្តមាន',
      value: `${stats.attendance_rate ?? 0}%`,
      icon: CalendarCheck,
      color: 'emerald',
    },
  ];

  const attendanceItems = [
    { label: 'មកទាន់ពេល', value: stats.today_present ?? 0, color: 'emerald' },
    { label: 'សុំច្បាប់', value: stats.today_permission ?? 0, color: 'amber' },
    { label: 'មកយឺត', value: stats.today_late ?? 0, color: 'blue' },
    { label: 'អវត្តមាន', value: stats.today_absent ?? 0, color: 'rose' },
  ];

  const maleStudents = Number(studentStats.male ?? 0);
  const femaleStudents = Number(studentStats.female ?? 0);
  const genderTotal = maleStudents + femaleStudents;
  const malePercent = genderTotal > 0 ? (maleStudents / genderTotal) * 100 : 0;
  const femalePercent = genderTotal > 0 ? (femaleStudents / genderTotal) * 100 : 0;
  const gradeStats = Array.isArray(studentStats.by_grade) ? studentStats.by_grade : [];
  const gradeStreamStats = Array.isArray(studentStats.by_grade_stream)
    ? studentStats.by_grade_stream
    : [];
  const countForGrade = (gradeLevel, stream = null) => {
    if (!stream) {
      return Number(
        gradeStats.find((row) => Number(row.grade_level) === gradeLevel)?.total ?? 0
      );
    }

    return gradeStreamStats
      .filter((row) => {
        const rowStream = ['social', 'social-science', 'social_science'].includes(
          String(row.stream).toLowerCase()
        )
          ? 'social_science'
          : String(row.stream).toLowerCase();
        return Number(row.grade_level) === gradeLevel && rowStream === stream;
      })
      .reduce((sum, row) => sum + Number(row.total || 0), 0);
  };
  const openStudentList = (filters = {}) => {
    const query = new URLSearchParams(filters);
    const queryString = query.toString();
    navigate(`/students${queryString ? `?${queryString}` : ''}`);
  };
  const teacherRows = [
    { label: 'ប្រុស', value: Number(teacherStats.male ?? 0), color: 'blue' },
    { label: 'ស្រី', value: Number(teacherStats.female ?? 0), color: 'rose' },
    { label: 'គ្រូប្រចាំថ្នាក់', value: Number(teacherStats.homeroom_count ?? 0), color: 'amber' },
  ];

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {apiError && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
          ⚠️ ទិន្នន័យខ្លះមិនអាចទាញយកពី API បានទេ។ សូមពិនិត្យការតភ្ជាប់ ហើយផ្ទុកទំព័រឡើងវិញ។
        </div>
      )}

      {/* ===== Header ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-500/20">
              <LayoutDashboard
                className="w-5 h-5 drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]"
                strokeWidth={2}
              />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              ផ្ទាំងគ្រប់គ្រង
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            សូមស្វាគមន៍, {user?.name || user?.username || 'Admin'} · វិទ្យាល័យ ហ៊ុន សែន ស្នួល
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/attendance')}
            className="px-3.5 py-2.5 bg-white dark:bg-[#1e293b] border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-xl text-[14px] font-semibold shadow-sm active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <CalendarCheck className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:inline">កត់ត្រាវត្តមាន</span>
          </button>

          <button
            onClick={() => navigate('/grades')}
            className="px-3.5 py-2.5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-[14px] font-semibold shadow-sm active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <ArrowUpRight className="w-4 h-4 text-violet-500" strokeWidth={2} />
            <span className="hidden sm:inline">បញ្ចូលពិន្ទុ</span>
          </button>

          <button
            onClick={() => navigate('/students')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>បន្ថែមសិស្ស</span>
          </button>
        </div>
      </div>

      {/* ===== KPI Cards ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          const c = COLORS[card.color];

          const content = (
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {loading ? (
                    <span className="inline-block w-12 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                  ) : (
                    card.value
                  )}
                </div>
              </div>
              <div
                className={`w-10 h-10 rounded-xl ${c.bg} ${c.text} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );

          return idx === 0 ? (
            <button
              key={idx}
              type="button"
              onClick={() => openStudentList()}
              aria-label="បើកបញ្ជីសិស្សទាំងអស់"
              className={`${cardClass} p-4 text-left cursor-pointer hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
            >
              {content}
            </button>
          ) : (
            <div key={idx} className={`${cardClass} p-4`}>
              {content}
            </div>
          );
        })}
      </div>

      {/* ===== Chart + Attendance ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart */}
        <div className={`lg:col-span-2 ${cardClass} p-5`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className={sectionTitleClass}>សិស្សចុះឈ្មោះថ្មីប្រចាំខែ</h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                រាប់តាមកាលបរិច្ឆេទបង្កើតកំណត់ត្រាសិស្ស
              </p>
            </div>
            <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md text-[12px] font-semibold border border-emerald-100 dark:border-emerald-500/20">
              <TrendingUp className="w-3.5 h-3.5" />
              {stats.total_students ?? 0} សិស្ស
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#64748b"
                  opacity={0.12}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Kantumruy Pro' }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    fontSize: 13,
                    fontFamily: 'Kantumruy Pro',
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    padding: '8px 12px',
                  }}
                  labelStyle={{ fontWeight: 600, marginBottom: 4, color: '#1e293b' }}
                  itemStyle={{ color: '#3b82f6', fontWeight: 700 }}
                />
                <Area
                  type="monotone"
                  dataKey="students"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorStudents)"
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance */}
        <div className={`${cardClass} p-5 flex flex-col justify-between`}>
          <div>
            <h3 className={`${sectionTitleClass} mb-4 flex items-center gap-2`}>
              <CalendarCheck className="w-4 h-4 text-amber-500" />
              វត្តមានថ្ងៃនេះ
            </h3>
            <div className="space-y-2.5">
              {attendanceItems.map((item, idx) => {
                const c = COLORS[item.color];
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border ${c.bg} ${c.border}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                      <span className={`text-[13px] font-semibold ${c.text}`}>{item.label}</span>
                    </div>
                    <span className={`text-[15px] font-bold ${c.text}`}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <button
            onClick={() => navigate('/attendance')}
            className="w-full mt-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[14px] font-medium transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
          >
            ពិនិត្យលម្អិត
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ===== Summary Cards ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Gender */}
        <div className={`${cardClass} p-5`}>
          <h4 className={`${sectionTitleClass} mb-4`}>ស្ថិតិសិស្ស</h4>
          <div className="space-y-3">
            <div className="flex justify-between text-[13px] mb-1.5">
              <button
                type="button"
                onClick={() => openStudentList({ gender: 'M' })}
                className="text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1.5 rounded-md hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                ប្រុស {maleStudents}
              </button>
              <button
                type="button"
                onClick={() => openStudentList({ gender: 'F' })}
                className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1.5 rounded-md hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                ស្រី {femaleStudents}
              </button>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden flex">
              <div className="bg-blue-500 h-full" style={{ width: `${malePercent}%` }} />
              <div className="bg-rose-500 h-full" style={{ width: `${femalePercent}%` }} />
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                បែងចែកតាមកម្រិតសិក្សា
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[7, 8, 10].map((gradeLevel) => (
                  <button
                    type="button"
                    key={gradeLevel}
                    onClick={() => openStudentList({ grade_level: gradeLevel })}
                    className="flex items-center justify-between gap-1 rounded-lg bg-slate-50 px-2 py-1.5 text-[11px] dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <span className="text-slate-500 dark:text-slate-400">ទូទៅ {gradeLevel}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {countForGrade(gradeLevel)}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => openStudentList({ grade_level: 9 })}
                className="w-full flex items-center justify-between rounded-lg bg-violet-50 px-2.5 py-1.5 text-[11px] dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 hover:bg-violet-100 dark:hover:bg-violet-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <span className="font-semibold text-violet-700 dark:text-violet-300">
                  ឌីប្លូម ថ្នាក់ទី ៩
                </span>
                <span className="font-bold text-violet-800 dark:text-violet-200">
                  {countForGrade(9)}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                {[11, 12].map((gradeLevel) => (
                  <div
                    key={gradeLevel}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1.5"
                  >
                    <div className="mb-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      ថ្នាក់ទី {gradeLevel}
                    </div>
                    <div className="flex justify-between gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() =>
                          openStudentList({ grade_level: gradeLevel, stream: 'science' })
                        }
                        className="text-emerald-700 dark:text-emerald-400 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        វិទ្យាសាស្ត្រ {countForGrade(gradeLevel, 'science')}
                      </button>
                      <button
                        type="button"
                        onClick={() => openStudentList({ grade_level: gradeLevel, stream: 'social' })}
                        className="text-violet-700 dark:text-violet-400 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      >
                        សង្គម {countForGrade(gradeLevel, 'social_science')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Grades */}
        <div className={`${cardClass} p-5`}>
          <h4 className={`${sectionTitleClass} mb-3`}>កម្រិតថ្នាក់</h4>
          {gradeStats.length === 0 ? (
            <p className="text-[13px] text-slate-400">មិនទាន់មានទិន្នន័យសិស្ស</p>
          ) : (
            <div className="text-[13.5px] leading-loose text-slate-600 dark:text-slate-300">
              {gradeStats.map((g, idx) => {
                const c = COLORS[['blue', 'violet', 'amber'][idx % 3]];
                const label = g.grade_level ? `ថ្នាក់ទី ${g.grade_level}` : 'មិនទាន់កំណត់ថ្នាក់';

                return (
                  <span key={g.grade_level ?? 'unassigned'}>
                    {g.grade_level ? (
                      <button
                        type="button"
                        onClick={() => openStudentList({ grade_level: g.grade_level })}
                        className={`font-semibold ${c.text} hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
                      >
                        {label}
                      </button>
                    ) : (
                      <span className="font-semibold text-slate-500 dark:text-slate-400">{label}</span>
                    )}{' '}
                    <span className="font-bold text-slate-900 dark:text-white">{g.total} នាក់</span>
                    {idx < gradeStats.length - 1 && (
                      <span className="text-slate-300 dark:text-slate-600"> · </span>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Teachers */}
        <div className={`${cardClass} p-5`}>
          <h4 className={`${sectionTitleClass} mb-3`}>គ្រូបង្រៀន</h4>
          <div className="text-[13.5px] leading-loose text-slate-600 dark:text-slate-300">
            {teacherRows.map((t, idx) => (
              <span key={idx}>
                <span className={`font-semibold ${COLORS[t.color].text}`}>{t.label}</span>{' '}
                <span className="font-bold text-slate-900 dark:text-white">{t.value} នាក់</span>
                {idx < teacherRows.length - 1 && (
                  <span className="text-slate-300 dark:text-slate-600"> · </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ===== Activities & Announcements ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Activities */}
        <div className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`${sectionTitleClass} flex items-center gap-2`}>
              <Clock className="w-4 h-4 text-cyan-500" />
              សកម្មភាពថ្មីៗ
            </h3>
            <button
              onClick={() => navigate('/security?tab=logs')}
              className="text-[12px] text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              មើលទាំងអស់
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {recentActivities.length === 0 && !loading && (
              <p className="py-6 text-center text-sm text-slate-400">
                មិនទាន់មានសកម្មភាពថ្មីៗទេ
              </p>
            )}
            {recentActivities.length > 0 &&
              recentActivities.map((rawActivity, idx) => {
                const act = {
                  time: rawActivity.created_at
                    ? new Date(rawActivity.created_at).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '',
                  user:
                    typeof rawActivity.user === 'string'
                      ? rawActivity.user
                      : rawActivity.causer_name ||
                        rawActivity.user?.name ||
                        rawActivity.user_name ||
                        '—',
                  action: rawActivity.description || rawActivity.action || '—',
                  badge: rawActivity.log_name || 'System',
                  badgeColor:
                    rawActivity.log_name === 'Attendance'
                      ? 'emerald'
                      : rawActivity.log_name === 'Students'
                        ? 'violet'
                        : 'blue',
                };
                const c = COLORS[act.badgeColor] || COLORS.blue;
                return (
                  <div key={idx} className="py-3 flex items-start justify-between gap-3 text-[13px]">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 flex items-center justify-center text-[12px] font-bold shrink-0">
                        {act.user.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {act.user}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5">{act.action}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block text-[11px] ${c.bg} ${c.text} border ${c.border} px-2 py-0.5 rounded-md font-semibold`}
                      >
                        {act.badge}
                      </span>
                      <div className="text-[11px] text-slate-400 mt-1.5">{act.time}</div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Announcements */}
        <div className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`${sectionTitleClass} flex items-center gap-2`}>
              <Megaphone className="w-4 h-4 text-rose-500" />
              ដំណឹងសំខាន់ៗ
            </h3>
            <button
              onClick={() => navigate('/communication')}
              className="text-[12px] text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              មើលទាំងអស់
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="py-8 text-center text-sm text-slate-400">មិនទាន់មានដំណឹងថ្មីៗទេ</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
