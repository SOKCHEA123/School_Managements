import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileText,
  Calendar,
  Award,
  CheckCircle2,
  AlertCircle,
  Plus,
  Calculator,
  Trophy,
  FileSpreadsheet,
  Printer,
  X,
  Trash2,
  BookOpen,
  Clock,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { examService, academicService } from '../../../services';
import { useApp } from '../../../context/AppContext';
import EnterScores from '../Scores/EnterScores';

const EXAM_TABS = [
  { key: 'exams', label: 'សម័យប្រឡង', icon: BookOpen },
  { key: 'schedule', label: 'កាលវិភាគប្រឡង', icon: Calendar },
  { key: 'enter-scores', label: 'បញ្ចូលពិន្ទុសិស្ស', icon: FileSpreadsheet },
  { key: 'calculation', label: 'គណនានិទ្ទេស', icon: Calculator },
  { key: 'ranking', label: 'ចំណាត់ថ្នាក់', icon: Trophy },
  { key: 'report-cards', label: 'ព្រឹត្តិបត្រពិន្ទុ', icon: FileText },
];

const FALLBACK_EXAMS = [
  {
    id: 1,
    title: 'ការប្រឡងឆមាសលើកទី ១',
    type: 'Semester Exam',
    academic_year: '2025-2026',
    start_date: '2026-12-15',
    end_date: '2026-12-18',
    status: 'upcoming',
    total_students: 850,
  },
  {
    id: 2,
    title: 'ការប្រឡងសាកល្បងបាក់ឌុប (Mock BacII)',
    type: 'National Mock Exam',
    academic_year: '2025-2026',
    start_date: '2026-11-20',
    end_date: '2026-11-21',
    status: 'upcoming',
    total_students: 260,
  },
  {
    id: 3,
    title: 'ការប្រឡងប្រចាំខែ វិច្ឆិកា',
    type: 'Monthly Test',
    academic_year: '2025-2026',
    start_date: '2026-11-28',
    end_date: '2026-11-30',
    status: 'planned',
    total_students: 850,
  },
];

const FALLBACK_SCHEDULES = [
  {
    date: '2026-12-15',
    time: '07:30 - 09:00 AM',
    subject: 'គណិតវិទ្យា (ថ្នាក់វិទ្យាសាស្ត្រ)',
    grade: 'ថ្នាក់ទី ១២',
    duration: '90 នាទី',
    rooms: 'បន្ទប់ 101 - 108',
  },
  {
    date: '2026-12-15',
    time: '09:30 - 11:00 AM',
    subject: 'រូបវិទ្យា',
    grade: 'ថ្នាក់ទី ១២',
    duration: '90 នាទី',
    rooms: 'បន្ទប់ 101 - 108',
  },
  {
    date: '2026-12-16',
    time: '07:30 - 09:00 AM',
    subject: 'អក្សរសាស្ត្រខ្មែរ',
    grade: 'ថ្នាក់ទី ១២',
    duration: '90 នាទី',
    rooms: 'បន្ទប់ 101 - 108',
  },
  {
    date: '2026-12-16',
    time: '09:30 - 11:00 AM',
    subject: 'គីមីវិទ្យា / ជីវវិទ្យា',
    grade: 'ថ្នាក់ទី ១២',
    duration: '90 នាទី',
    rooms: 'បន្ទប់ 101 - 108',
  },
  {
    date: '2026-12-17',
    time: '07:30 - 09:00 AM',
    subject: 'ភាសាអង់គ្លេស',
    grade: 'ថ្នាក់ទី ១២',
    duration: '90 នាទី',
    rooms: 'បន្ទប់ 101 - 108',
  },
];

const FALLBACK_RANKINGS = [
  {
    rank: 1,
    student_code: 'STU7589',
    name: 'សុខ ចាន់ដារ៉ា',
    classroom: '12A',
    total_score: 475,
    average: 95.0,
    letter_grade: 'A',
  },
  {
    rank: 2,
    student_code: 'STU8901',
    name: 'កែវ វិសាល',
    classroom: '12A',
    total_score: 445,
    average: 89.0,
    letter_grade: 'A',
  },
  {
    rank: 3,
    student_code: 'STU9120',
    name: 'ហេង សុជាតា',
    classroom: '12A',
    total_score: 412,
    average: 82.4,
    letter_grade: 'B',
  },
  {
    rank: 4,
    student_code: 'STU9121',
    name: 'ម៉ៅ វណ្ណដា',
    classroom: '12A',
    total_score: 388,
    average: 77.6,
    letter_grade: 'B',
  },
  {
    rank: 5,
    student_code: 'STU9122',
    name: 'ជា រស្មី',
    classroom: '12A',
    total_score: 355,
    average: 71.0,
    letter_grade: 'C',
  },
];

const GRADE_SCALE = [
  {
    grade: 'និទ្ទេស A',
    range: 'មធ្យមភាគ ≥ 85.0%',
    desc: 'ល្អប្រសើរ (Excellent)',
    accent: 'border-t-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    grade: 'និទ្ទេស B',
    range: '75.0% - 84.9%',
    desc: 'ល្អណាស់ (Very Good)',
    accent: 'border-t-blue-500',
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    grade: 'និទ្ទេស C',
    range: '65.0% - 74.9%',
    desc: 'ល្អ (Good)',
    accent: 'border-t-cyan-500',
    badge: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  },
  {
    grade: 'និទ្ទេស D',
    range: '55.0% - 64.9%',
    desc: 'ល្អបង្គួរ (Fair)',
    accent: 'border-t-amber-500',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    grade: 'និទ្ទេស E',
    range: '50.0% - 54.9%',
    desc: 'មធ្យម (Passing)',
    accent: 'border-t-orange-500',
    badge: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
  {
    grade: 'និទ្ទេស F',
    range: '< 50.0%',
    desc: 'ធ្លាក់ (Fail)',
    accent: 'border-t-rose-500',
    badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
];

const Exams = () => {
  const { lang } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab') || 'exams';
  const currentTab = EXAM_TABS.some((t) => t.key === rawTab) ? rawTab : 'exams';

  const [exams, setExams] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [rankings, setRankings] = useState([]);
  const [reportCards, setReportCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [calcSummary, setCalcSummary] = useState(null);
  const [gradeScale, setGradeScale] = useState(GRADE_SCALE);

  // Modal: Create Exam
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [submittingExam, setSubmittingExam] = useState(false);
  const [newExam, setNewExam] = useState({
    title: '',
    academic_year: '2025-2026',
    start_date: '2026-12-15',
    end_date: '2026-12-20',
    status: 'upcoming',
  });

  // Modal: Create Schedule
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [submittingSchedule, setSubmittingSchedule] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    date: '2026-12-15',
    time: '07:30 - 09:00 AM',
    subject: 'គណិតវិទ្យា',
    grade: 'ថ្នាក់ទី ១២',
    duration: '90 នាទី',
    rooms: 'បន្ទប់ 101 - 108',
  });

  const setTab = (tab) => {
    setSearchParams({ tab }, { replace: true });
  };

  const showBanner = useCallback((type, text) => {
    setBanner({ type, text });
    setTimeout(() => {
      setBanner({ type: '', text: '' });
    }, 3500);
  }, []);

  useEffect(() => {
    let isMounted = true;
    academicService.getGradingRules()
      .then((rules) => {
        if (!isMounted || !Array.isArray(rules)) return;
        const styles = {
          A: ['border-t-emerald-500', 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'],
          B: ['border-t-blue-500', 'bg-blue-500/10 text-blue-600 dark:text-blue-400'],
          C: ['border-t-cyan-500', 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'],
          D: ['border-t-amber-500', 'bg-amber-500/10 text-amber-600 dark:text-amber-400'],
          E: ['border-t-orange-500', 'bg-orange-500/10 text-orange-600 dark:text-orange-400'],
          F: ['border-t-rose-500', 'bg-rose-500/10 text-rose-600 dark:text-rose-400'],
        };
        const activeRules = rules.filter((rule) => rule.is_active !== false);
        if (activeRules.length > 0) {
          setGradeScale(activeRules.map((rule) => {
            const [accent, badge] = styles[rule.grade] || styles.F;
            const min = Number(rule.min_score).toString();
            const max = Number(rule.max_score).toString();
            return {
              grade: `និទ្ទេស ${rule.grade}`,
              range: `${min}% - ${max}%`,
              desc: rule.label_km,
              accent,
              badge,
            };
          }));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchExamsData = useCallback(async () => {
    setLoading(true);
    try {
      const [eRes, sRes, rRes, rcRes] = await Promise.all([
        examService.getExams(),
        examService.getExamSchedule(),
        examService.getStudentRankings(),
        examService.getReportCards(),
      ]);
      setExams(eRes?.exams || eRes?.data || []);
      setSchedules(sRes?.schedules || eRes?.exam_schedule || sRes?.data || []);
      setRankings(rRes?.rankings || rRes?.data || []);
      setReportCards(rcRes?.cards || rcRes?.data || []);
    } catch (err) {
      console.warn('Error fetching exam data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExamsData();
  }, [fetchExamsData]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setSubmittingExam(true);
    try {
      await examService.createExam(newExam);
      showBanner('success', 'បានបង្កើតសម័យប្រឡងថ្មីដោយជោគជ័យ!');
      setIsExamModalOpen(false);
      setNewExam({
        title: '',
        academic_year: '2025-2026',
        start_date: '2026-12-15',
        end_date: '2026-12-20',
        status: 'upcoming',
      });
      fetchExamsData();
    } catch {
      showBanner('error', 'បរាជ័យក្នុងការបង្កើតសម័យប្រឡង');
    } finally {
      setSubmittingExam(false);
    }
  };

  const handleDeleteExam = async (id) => {
    if (!window.confirm('តើអ្នកចង់លុបសម័យប្រឡងនេះមែនទេ?')) return;
    try {
      await examService.deleteExam(id);
      showBanner('success', 'បានលុបសម័យប្រឡងរួចរាល់');
      fetchExamsData();
    } catch {
      showBanner('error', 'បរាជ័យក្នុងការលុប');
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    setSubmittingSchedule(true);
    try {
      await examService.createExamSchedule(newSchedule);
      showBanner('success', 'បានបន្ថែមវិញ្ញាសាក្នុងកាលវិភាគប្រឡងដោយជោគជ័យ!');
      setIsScheduleModalOpen(false);
      fetchExamsData();
    } catch {
      showBanner('error', 'បរាជ័យក្នុងការរក្សាទុកកាលវិភាគ');
    } finally {
      setSubmittingSchedule(false);
    }
  };

  const handleRunCalculation = async () => {
    setCalculating(true);
    try {
      const res = await examService.calculateGrades();
      setCalcSummary(res?.summary || null);
      showBanner('success', 'បានដំណើរការគណនាពិន្ទុ និងនិទ្ទេសសិស្សរួចរាល់!');
    } catch {
      showBanner('error', 'បរាជ័យក្នុងការគណនា');
    } finally {
      setCalculating(false);
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20';
      case 'planned':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default:
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-colors';

  const cardClass =
    'bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs';

  const displayExams = exams.length > 0 ? exams : FALLBACK_EXAMS;
  const displaySchedules = schedules.length > 0 ? schedules : FALLBACK_SCHEDULES;
  const displayRankings = rankings.length > 0 ? rankings : FALLBACK_RANKINGS;

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 min-h-full pb-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 mb-1">
            <Award className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Academic Assessment' : 'ប្រព័ន្ធគ្រប់គ្រងការប្រឡង'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            ការប្រឡង & លទ្ធផល (Examination & Results)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            គ្រប់គ្រងសម័យប្រឡង កាលវិភាគ បញ្ចូលពិន្ទុ គណនានិទ្ទេស ចំណាត់ថ្នាក់ និងព្រឹត្តិបត្រពិន្ទុ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsExamModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>បង្កើតសម័យប្រឡង</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {EXAM_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/25'
                  : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-blue-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Alert Banner */}
      {banner.text && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2.5 border transition-all ${
            banner.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
              : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25'
          }`}
        >
          {banner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {loading ? (
        <div className={`${cardClass} py-16 flex flex-col items-center justify-center gap-3`}>
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            កំពុងទាញយកទិន្នន័យការប្រឡង...
          </p>
        </div>
      ) : (
        <>
          {/* TAB 1: EXAM MANAGEMENT */}
          {currentTab === 'exams' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {displayExams.map((ex) => (
                <div
                  key={ex.id}
                  className={`${cardClass} p-5 flex flex-col justify-between hover:border-blue-500/40 hover:shadow-md transition-all group`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <span className="text-[11px] bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold px-2.5 py-1 rounded-lg">
                        {ex.type || 'ប្រឡងផ្លូវការ'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize ${getStatusBadgeStyle(
                          ex.status
                        )}`}
                      >
                        {ex.status || 'upcoming'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {ex.title}
                    </h3>

                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-3.5 space-y-2 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span>ឆ្នាំសិក្សា:</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                          {ex.academic_year}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>កាលបរិច្ឆេទ:</span>
                        <span className="font-mono text-slate-700 dark:text-slate-200">
                          {ex.start_date} → {ex.end_date}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>បេក្ខជនសរុប:</span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {ex.total_students || 850} នាក់
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('schedule')}
                      className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      មើលកាលវិភាគ →
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setTab('enter-scores')}
                        className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                      >
                        បញ្ចូលពិន្ទុ →
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExam(ex.id)}
                        title="លុបសម័យប្រឡង"
                        className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentTab === 'enter-scores' && <EnterScores embedded />}

          {/* TAB 2: EXAM SCHEDULE */}
          {currentTab === 'schedule' && (
            <div className={`${cardClass} p-5 sm:p-6 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    កាលវិភាគប្រឡងលម្អិតតាមមុខវិជ្ជា (Detailed Exam Timetable)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    កាលបរិច្ឆេទ ម៉ោងប្រឡង រយៈពេល និងបន្ទប់ប្រឡងសម្រាប់វិញ្ញាសានីមួយៗ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(true)}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-600/20 self-start sm:self-auto transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>បន្ថែមវិញ្ញាសាប្រឡង</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">កាលបរិច្ឆេទ</th>
                      <th className="py-3.5 px-4">ម៉ោងប្រឡង</th>
                      <th className="py-3.5 px-4">មុខវិជ្ជាវិញ្ញាសា</th>
                      <th className="py-3.5 px-4">កម្រិតថ្នាក់</th>
                      <th className="py-3.5 px-4">រយៈពេល</th>
                      <th className="py-3.5 px-4">បន្ទប់ប្រឡង</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {displaySchedules.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-blue-600 dark:text-blue-400 font-bold whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 opacity-75" />
                            {row.time}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                          {row.subject}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {row.grade}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {row.duration}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {row.rooms}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: GRADE CALCULATION */}
          {currentTab === 'calculation' && (
            <div className={`${cardClass} p-5 sm:p-6 space-y-6`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    រូបមន្តគណនាពិន្ទុ និងការកំណត់និទ្ទេស (Grade Scale MoEYS)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    ប្រព័ន្ធគណនាពិន្ទុមធ្យមភាគ និងកម្រិតនិទ្ទេសស្វ័យប្រវត្តិតាមស្តង់ដារក្រសួងអប់រំ យុវជន និងកីឡា
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunCalculation}
                  disabled={calculating}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-sm shadow-emerald-600/20 flex items-center gap-2 cursor-pointer self-start sm:self-auto transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {calculating ? 'កំពុងគណនា...' : 'ដំណើរការគណនាពិន្ទុស្វ័យប្រវត្តិ'}
                  </span>
                </button>
              </div>

              {calcSummary && (
                <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/25 space-y-2.5">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    លទ្ធផលគណនាថ្មីៗ: គណនាសិស្សសរុប {calcSummary.total_students_calculated} នាក់ (អត្រាជាប់ {calcSummary.pass_rate})
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-emerald-600 dark:text-emerald-400">
                      និទ្ទេស A: {calcSummary.grade_A}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-blue-600 dark:text-blue-400">
                      និទ្ទេស B: {calcSummary.grade_B}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-cyan-600 dark:text-cyan-400">
                      និទ្ទេស C: {calcSummary.grade_C}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-amber-600 dark:text-amber-400">
                      និទ្ទេស D: {calcSummary.grade_D}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-orange-600 dark:text-orange-400">
                      និទ្ទេស E: {calcSummary.grade_E}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/70 text-rose-600 dark:text-rose-400">
                      និទ្ទេស F: {calcSummary.grade_F}
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {gradeScale.map((g, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 border-t-4 ${g.accent} hover:-translate-y-0.5 transition-transform`}
                  >
                    <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-lg ${g.badge}`}>
                      {g.grade}
                    </span>
                    <div className="text-xs font-mono font-bold mt-3 text-slate-900 dark:text-white">
                      {g.range}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {g.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: STUDENT RANKING */}
          {currentTab === 'ranking' && (
            <div className={`${cardClass} p-5 sm:p-6 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    តារាងចំណាត់ថ្នាក់សិស្ស (Student Ranking - MoEYS Standard)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    ចំណាត់ថ្នាក់តាមថ្នាក់នីមួយៗ គិតតាមមធ្យមភាគពិន្ទុ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-sm shadow-blue-600/20 self-start sm:self-auto transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>បោះពុម្ពតារាងចំណាត់ថ្នាក់</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4 text-center">ចំណាត់ថ្នាក់</th>
                      <th className="py-3.5 px-4">អត្តលេខ</th>
                      <th className="py-3.5 px-4">ឈ្មោះសិស្ស</th>
                      <th className="py-3.5 px-4">ថ្នាក់</th>
                      <th className="py-3.5 px-4">ពិន្ទុសរុប</th>
                      <th className="py-3.5 px-4">មធ្យមភាគ</th>
                      <th className="py-3.5 px-4 text-center">និទ្ទេស</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {displayRankings.map((r, idx) => {
                      const rankBadge =
                        r.rank === 1
                          ? 'bg-amber-500 text-white shadow-xs shadow-amber-500/40'
                          : r.rank === 2
                          ? 'bg-slate-400 text-white'
                          : r.rank === 3
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';

                      return (
                        <tr
                          key={idx}
                          className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-bold text-xs ${rankBadge}`}
                            >
                              {r.rank}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                            {r.student_code || r.code}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                            {r.name || r.full_name_km}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                            {r.classroom || r.class}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-700 dark:text-slate-200">
                            {r.total_score || (r.average ? (r.average * 5).toFixed(1) : '-')}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {r.average}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-block px-2.5 py-1 rounded-lg font-bold text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                              {r.letter_grade || r.grade}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: REPORT CARDS */}
          {currentTab === 'report-cards' && (
            <div className={`${cardClass} p-5 sm:p-6 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    ព្រឹត្តិបត្រពិន្ទុសិស្ស និងសៀវភៅតាមដាន (Report Cards & Transcript)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    ទាញយក ឬបោះពុម្ពសន្លឹកព្រឹត្តិបត្រពិន្ទុប្រចាំឆមាសជូនអាណាព្យាបាល
                    {reportCards.length > 0 ? ` (${reportCards.length} កំណត់ត្រា)` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-sm shadow-blue-600/20 self-start sm:self-auto transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>បោះពុម្ពព្រឹត្តិបត្រទាំងអស់</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      ព្រឹត្តិបត្រពិន្ទុឆមាសទី ១
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      ទម្រង់ផ្លូវការក្រសួងអប់រំ យុវជន និងកីឡា សម្រាប់សិស្សថ្នាក់ទី ១០ ដល់ ១២
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex gap-2">
                    <button
                      type="button"
                      onClick={() => showBanner('success', 'កំពុងរៀបចំឯកសារ PDF ព្រឹត្តិបត្រពិន្ទុ...')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                    >
                      ទាញយក PDF
                    </button>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      តារាងកិត្តិយស (Honor Roll)
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      បញ្ជីសិស្សពូកែចំណាត់ថ្នាក់លេខ ១, ២, ៣ ប្រចាំវិទ្យាល័យ និងតាមថ្នាក់
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex gap-2">
                    <button
                      type="button"
                      onClick={() => showBanner('success', 'កំពុងរៀបចំឯកសារ PDF តារាងកិត្តិយស...')}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                    >
                      ទាញយកតារាងកិត្តិយស
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal: Create Exam */}
      {isExamModalOpen && (
        <div
          onClick={() => setIsExamModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs font-khmer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-xl"
          >
            <div className="flex justify-between items-center pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                បង្កើតសម័យប្រឡងថ្មី
              </h3>
              <button
                type="button"
                onClick={() => setIsExamModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ចំណងជើងសម័យប្រឡង
                </label>
                <input
                  type="text"
                  required
                  placeholder="ការប្រឡងឆមាសទី ២"
                  value={newExam.title}
                  onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ឆ្នាំសិក្សា
                </label>
                <input
                  type="text"
                  required
                  value={newExam.academic_year}
                  onChange={(e) =>
                    setNewExam({ ...newExam, academic_year: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    កាលបរិច្ឆេទចាប់ផ្តើម
                  </label>
                  <input
                    type="date"
                    required
                    value={newExam.start_date}
                    onChange={(e) =>
                      setNewExam({ ...newExam, start_date: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    កាលបរិច្ឆេទបញ្ចប់
                  </label>
                  <input
                    type="date"
                    required
                    value={newExam.end_date}
                    onChange={(e) =>
                      setNewExam({ ...newExam, end_date: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold cursor-pointer transition-colors"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  disabled={submittingExam}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-bold cursor-pointer transition-colors"
                >
                  {submittingExam ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Schedule */}
      {isScheduleModalOpen && (
        <div
          onClick={() => setIsScheduleModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs font-khmer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-xl"
          >
            <div className="flex justify-between items-center pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                បន្ថែមវិញ្ញាសាក្នុងកាលវិភាគ
              </h3>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    កាលបរិច្ឆេទ
                  </label>
                  <input
                    type="date"
                    required
                    value={newSchedule.date}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, date: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    ម៉ោងប្រឡង
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="07:30 - 09:00 AM"
                    value={newSchedule.time}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, time: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  មុខវិជ្ជា
                </label>
                <input
                  type="text"
                  required
                  placeholder="គណិតវិទ្យា"
                  value={newSchedule.subject}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, subject: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    កម្រិតថ្នាក់
                  </label>
                  <input
                    type="text"
                    value={newSchedule.grade}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, grade: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    បន្ទប់ប្រឡង
                  </label>
                  <input
                    type="text"
                    value={newSchedule.rooms}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, rooms: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold cursor-pointer transition-colors"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  disabled={submittingSchedule}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-bold cursor-pointer transition-colors"
                >
                  {submittingSchedule ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Exams;
