import React, { useState, useEffect, useMemo } from 'react';
import {
  Award, TrendingUp, CheckCircle2, AlertTriangle, XCircle, RefreshCw,
  Users, ShieldCheck, ArrowRight, Search, Filter, CheckSquare, Square,
  GraduationCap, BookOpen, School, X, ArrowDownUp, Download,
  UserCheck, UserX, ListChecks, SlidersHorizontal, ChevronDown
} from 'lucide-react';
import { studentServicesService, API } from '../../../services';

/* ══════════════ ស្តង់ដារវាយតម្លៃឡើងថ្នាក់ (វិទ្យាល័យកម្ពុជា) ══════════════
 * មធ្យមភាគប្រចាំឆ្នាំ (លើ 50):
 *   ជាប់ឡើងថ្នាក់  : ≥ 25.00  (50%)
 *   ប្រឡងសង       : 20.00 – 24.99 (40% – <50%)
 *   ត្រួតថ្នាក់      : < 20.00
 * និទ្ទេស: A(≥90%) B(≥80%) C(≥70%) D(≥60%) E(≥50%) F(<50%)
 */
const SCORE_SCALE = 50;
const PASS_MIN = SCORE_SCALE * 0.5;
const RE_EXAM_MIN = SCORE_SCALE * 0.4;

const PASS_LABEL = PASS_MIN.toFixed(1);
const RE_EXAM_LABEL = RE_EXAM_MIN.toFixed(1);
const RE_EXAM_MAX_LABEL = (PASS_MIN - 0.01).toFixed(2);

const LETTER_GRADES = [
  { letter: 'A', min: 0.9, label: 'ល្អប្រសើរ', chip: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30' },
  { letter: 'B', min: 0.8, label: 'ល្អ', chip: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30' },
  { letter: 'C', min: 0.7, label: 'មធ្យម', chip: 'bg-cyan-100 text-cyan-700 border-cyan-300 dark:bg-cyan-500/20 dark:text-cyan-400 dark:border-cyan-500/30' },
  { letter: 'D', min: 0.6, label: 'ខ្សោយបន្តិច', chip: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30' },
  { letter: 'E', min: 0.5, label: 'ខ្សោយ', chip: 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/30' },
  { letter: 'F', min: 0, label: 'ធ្លាក់', chip: 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30' },
];

const getLetterGrade = (score) => {
  const pct = score / SCORE_SCALE;
  return LETTER_GRADES.find((g) => pct >= g.min) || LETTER_GRADES[LETTER_GRADES.length - 1];
};

const getPromotionStatus = (score) => {
  if (score >= PASS_MIN) return 'eligible';
  if (score >= RE_EXAM_MIN) return 're_exam';
  return 'retained';
};

const DEFAULT_HIGH_SCHOOL_CLASSES = [
  { id: 1, name: '10A', grade_level: 10, stream: 'ថ្នាក់ទូទៅ' },
  { id: 2, name: '10B', grade_level: 10, stream: 'ថ្នាក់ទូទៅ' },
  { id: 3, name: '11A', grade_level: 11, stream: 'វិទ្យាសាស្ត្រ' },
  { id: 4, name: '11B', grade_level: 11, stream: 'វិទ្យាសាស្ត្រសង្គម' },
  { id: 5, name: '12A', grade_level: 12, stream: 'វិទ្យាសាស្ត្រ' },
  { id: 6, name: '12B', grade_level: 12, stream: 'វិទ្យាសាស្ត្រសង្គម' },
];

const StudentPromotion = () => {
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [message, setMessage] = useState('');

  const [classrooms, setClassrooms] = useState([]);
  const [fromClassId, setFromClassId] = useState('');
  const [toClassId, setToClassId] = useState('');

  // ── Filters & Sort ──
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');     // all | eligible | re_exam | retained
  const [filterGender, setFilterGender] = useState('all');     // all | male | female
  const [filterStream, setFilterStream] = useState('all');     // all | <stream name>
  const [sortBy, setSortBy] = useState('name_asc');            // name_asc | name_desc | score_desc | score_asc | code_asc

  const [students, setStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
  };

  const isHighSchoolClass = (c) => {
    const grade = Number(c.grade_level || (c.name ? c.name.match(/\d+/)?.[0] : 0));
    return grade >= 10 && grade <= 12;
  };

  const loadClassrooms = async () => {
    try {
      const res = await API.get('/admin/classrooms');
      const list = res.data?.data || res.data || [];
      const highSchoolOnly = Array.isArray(list) ? list.filter(isHighSchoolClass) : [];

      if (highSchoolOnly.length > 0) {
        highSchoolOnly.sort((a, b) => {
          const gd = Number(a.grade_level || 10) - Number(b.grade_level || 10);
          return gd !== 0 ? gd : (a.name || '').localeCompare(b.name || '');
        });
        setClassrooms(highSchoolOnly);
        setFromClassId((prev) => prev || String(highSchoolOnly[0].id));
      } else {
        setClassrooms(DEFAULT_HIGH_SCHOOL_CLASSES);
        setFromClassId('1');
      }
    } catch {
      setClassrooms(DEFAULT_HIGH_SCHOOL_CLASSES);
      setFromClassId('1');
    }
  };

  const loadStudents = async (cid) => {
    setStudentsLoading(true);
    try {
      const res = await API.get('/admin/students', { params: { classroom_id: cid } });
      const raw = res.data?.data || res.data || [];
      const list = (Array.isArray(raw) ? raw : []).map((st) => ({
        ...st,
        avg_score: Number(st.avg_score ?? 0),
        attendance_rate: st.attendance_rate ?? null,
      }));
      setStudents(list);
      // Auto-select only eligible
      setSelectedStudentIds(
        list.filter((s) => getPromotionStatus(s.avg_score) === 'eligible').map((s) => s.id)
      );
    } catch (err) {
      console.warn('Failed to fetch students', err);
      setStudents([]);
      setSelectedStudentIds([]);
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => { loadClassrooms(); }, []);
  useEffect(() => { if (fromClassId) loadStudents(fromClassId); }, [fromClassId]);

  const currentClassObj = useMemo(
    () => classrooms.find((c) => String(c.id) === String(fromClassId)),
    [classrooms, fromClassId]
  );

  const currentGrade = Number(
    currentClassObj?.grade_level || (currentClassObj?.name?.match(/\d+/)?.[0] ?? 10)
  );

  const availableTargetClasses = useMemo(() => {
    if (currentGrade === 10) return classrooms.filter((c) => Number(c.grade_level) === 11);
    if (currentGrade === 11) return classrooms.filter((c) => Number(c.grade_level) === 12);
    return [];
  }, [classrooms, currentGrade]);

  useEffect(() => {
    if (!fromClassId) return;
    if (currentGrade === 12) {
      setToClassId('graduated');
    } else if (availableTargetClasses.length > 0) {
      const sectionLetter = currentClassObj?.name?.slice(-1);
      const matchedClass = availableTargetClasses.find((c) => c.name?.slice(-1) === sectionLetter);
      setToClassId(String((matchedClass || availableTargetClasses[0]).id));
    } else {
      setToClassId('');
    }
  }, [fromClassId, currentGrade, availableTargetClasses, currentClassObj]);

  const targetClassObj = useMemo(() => {
    if (toClassId === 'graduated') return null;
    return classrooms.find((c) => String(c.id) === String(toClassId));
  }, [classrooms, toClassId]);

  const stats = useMemo(() => {
    const total = students.length;
    const count = (k) =>
      students.filter((s) => getPromotionStatus(Number(s.avg_score || 0)) === k).length;
    const eligible = count('eligible');
    return {
      total,
      eligible,
      reExam: count('re_exam'),
      retained: count('retained'),
      pct: total ? ((eligible / total) * 100).toFixed(1) : '0.0',
    };
  }, [students]);

  // ការចែកចាយនិទ្ទេស
  const gradeDistribution = useMemo(() => {
    const dist = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
    students.forEach((s) => { dist[getLetterGrade(Number(s.avg_score || 0)).letter]++; });
    return dist;
  }, [students]);

  // Streams ដែលមានក្នុងបញ្ជីសិស្ស
  const availableStreams = useMemo(() => {
    const set = new Set();
    students.forEach((s) => { if (s.stream) set.add(s.stream); });
    return Array.from(set);
  }, [students]);

  // ── Filter + Sort ──
  const filteredStudents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    let result = students.filter((s) => {
      const sName = (s.full_name_km || s.name || s.full_name_en || '').toLowerCase();
      const sCode = (s.student_code || s.student_id_card || '').toLowerCase();
      const matchesSearch = !q || sName.includes(q) || sCode.includes(q);

      const score = Number(s.avg_score || 0);
      const matchesStatus = filterStatus === 'all' || getPromotionStatus(score) === filterStatus;

      const gender = s.gender === 'female' || s.gender === 'ស្រី' ? 'female' : 'male';
      const matchesGender = filterGender === 'all' || gender === filterGender;

      const matchesStream = filterStream === 'all' || s.stream === filterStream;

      return matchesSearch && matchesStatus && matchesGender && matchesStream;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case 'name_desc': return (b.full_name_km || b.name || '').localeCompare(a.full_name_km || a.name || '');
        case 'score_desc': return Number(b.avg_score || 0) - Number(a.avg_score || 0);
        case 'score_asc': return Number(a.avg_score || 0) - Number(b.avg_score || 0);
        case 'code_asc': return (a.student_code || a.student_id_card || '').localeCompare(b.student_code || b.student_id_card || '');
        case 'name_asc':
        default:
          return (a.full_name_km || a.name || '').localeCompare(b.full_name_km || b.name || '');
      }
    });

    return result;
  }, [students, searchQuery, filterStatus, filterGender, filterStream, sortBy]);

  const selectedNotEligibleCount = useMemo(
    () => students.filter((s) =>
      selectedStudentIds.includes(s.id) &&
      getPromotionStatus(Number(s.avg_score || 0)) !== 'eligible'
    ).length,
    [students, selectedStudentIds]
  );

  // ── Selection Handlers ──
  const handleToggleSelectAll = () => {
    const filteredIds = filteredStudents.map((s) => s.id);
    const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selectedStudentIds.includes(id));
    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleToggleStudent = (id) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectEligibleOnly = () => {
    setSelectedStudentIds(
      filteredStudents
        .filter((s) => getPromotionStatus(Number(s.avg_score || 0)) === 'eligible')
        .map((s) => s.id)
    );
    showMsg('✅ បានជ្រើសរើសតែសិស្សដែលជាប់លក្ខខណ្ឌ');
  };

  const handleInvertSelection = () => {
    const filteredIds = filteredStudents.map((s) => s.id);
    const inFiltered = new Set(selectedStudentIds.filter((id) => filteredIds.includes(id)));
    const others = selectedStudentIds.filter((id) => !filteredIds.includes(id));
    const inverted = filteredIds.filter((id) => !inFiltered.has(id));
    setSelectedStudentIds([...others, ...inverted]);
  };

  const handleClearSelection = () => setSelectedStudentIds([]);

  // ── Export CSV ──
  const handleExportCSV = () => {
    if (filteredStudents.length === 0) {
      showMsg('❌ គ្មានទិន្នន័យសម្រាប់ទាញយក');
      return;
    }
    const rows = [
      ['អត្តលេខ', 'ឈ្មោះ', 'ភេទ', 'ថ្នាក់', 'មធ្យមភាគ', 'និទ្ទេស', 'វត្តមាន', 'ការវាយតម្លៃ'],
      ...filteredStudents.map((s) => {
        const score = Number(s.avg_score || 0);
        const status = getPromotionStatus(score);
        return [
          s.student_code || s.student_id_card || `HSS${s.id}`,
          s.full_name_km || s.name || '',
          s.gender === 'female' || s.gender === 'ស្រី' ? 'ស្រី' : 'ប្រុស',
          currentClassObj?.name || '',
          score.toFixed(1),
          getLetterGrade(score).letter,
          s.attendance_rate != null ? `${s.attendance_rate}%` : '',
          status === 'eligible' ? 'ជាប់' : status === 're_exam' ? 'ប្រឡងសង' : 'ត្រួតថ្នាក់',
        ];
      }),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${currentClassObj?.name || 'class'}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('✅ បានទាញយកឯកសារ CSV ដោយជោគជ័យ');
  };

  const handleOpenConfirm = () => {
    if (selectedStudentIds.length === 0) return showMsg('❌ សូមជ្រើសរើសសិស្សយ៉ាងហោចណាស់ម្នាក់');
    if (!toClassId) return showMsg('❌ សូមជ្រើសរើសថ្នាក់ដែលត្រូវឡើងទៅជាមុនសិន');
    setIsConfirmModalOpen(true);
  };

  const executePromotion = async () => {
    setPromoting(true);
    try {
      const payload = {
        student_ids: selectedStudentIds,
        from_classroom_id: fromClassId,
        to_classroom_id: toClassId,
        action: toClassId === 'graduated' ? 'graduate' : 'promote',
      };
      const res = await studentServicesService.promoteStudents(payload);
      showMsg(`✅ ${res?.message || 'បានដំឡើងថ្នាក់ដោយជោគជ័យ!'}`);
      setIsConfirmModalOpen(false);
      loadStudents(fromClassId);
    } catch {
      showMsg('❌ បរាជ័យក្នុងការដំណើរការ សូមព្យាយាមម្តងទៀត');
    } finally {
      setPromoting(false);
    }
  };

  const isAllFilteredSelected =
    filteredStudents.length > 0 && filteredStudents.every((s) => selectedStudentIds.includes(s.id));

  const activeFilterCount =
    (filterStatus !== 'all' ? 1 : 0) +
    (filterGender !== 'all' ? 1 : 0) +
    (filterStream !== 'all' ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const resetAllFilters = () => {
    setFilterStatus('all');
    setFilterGender('all');
    setFilterStream('all');
    setSearchQuery('');
    setSortBy('name_asc');
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 pb-16">
      {/* ══════════ 1. HEADER ══════════ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 border border-emerald-100 dark:border-emerald-500/20 shadow-sm mt-0.5">
            <School className="w-5 h-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                ការឡើងថ្នាក់សិស្សវិទ្យាល័យ
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                ថ្នាក់ទី ១០ • ១១ • ១២
              </span>
            </div>
            <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
              ប្រព័ន្ធវាយតម្លៃ និងដំឡើងថ្នាក់កម្រិតមធ្យមសិក្សាទុតិយភូមិ (វិទ្យាល័យ ហ៊ុន សែន ស្នួល)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => { if (fromClassId) loadStudents(fromClassId); }}
          className="px-5 py-2.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm active:scale-95"
        >
          <RefreshCw className={`w-4 h-4 ${studentsLoading ? 'animate-spin text-emerald-500' : ''}`} />
          <span>ធ្វើបច្ចុប្បន្នភាព</span>
        </button>
      </div>

      {/* Alert */}
      {message && (
        <div className={`p-4 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2.5 shadow-sm ${
          message.includes('✅')
            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
            : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
        }`}>
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="opacity-70 hover:opacity-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ══════════ 2. STAT CARDS ══════════ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setFilterStatus(filterStatus === 'eligible' ? 'all' : 'eligible')}
          className={`text-left p-5 rounded-2xl bg-white dark:bg-[#1e293b] border transition-all cursor-pointer ${
            filterStatus === 'eligible'
              ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
              : 'border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
              គ្រប់លក្ខខណ្ឌឡើងថ្នាក់ (≥ {PASS_LABEL})
            </span>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2.5">
            {stats.eligible} <span className="text-sm font-medium text-slate-400">/ {stats.total} នាក់</span>
          </div>
          <div className="text-[12px] text-emerald-600/80 dark:text-emerald-400/80 mt-1 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> {stats.pct}% នៃសិស្សក្នុងថ្នាក់នេះ
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus(filterStatus === 're_exam' ? 'all' : 're_exam')}
          className={`text-left p-5 rounded-2xl bg-white dark:bg-[#1e293b] border transition-all cursor-pointer ${
            filterStatus === 're_exam'
              ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-md'
              : 'border-slate-200 dark:border-slate-800 shadow-sm hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
              ត្រូវប្រឡងសង ({RE_EXAM_LABEL} - {RE_EXAM_MAX_LABEL})
            </span>
            <span className="p-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-500">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black text-amber-500 mt-2.5">
            {stats.reExam} <span className="text-sm font-medium text-slate-400">នាក់</span>
          </div>
          <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            ប្រឡងសងមុខវិជ្ជាធ្លាក់មុនបើកបវេសនកាល
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus(filterStatus === 'retained' ? 'all' : 'retained')}
          className={`text-left p-5 rounded-2xl bg-white dark:bg-[#1e293b] border transition-all cursor-pointer ${
            filterStatus === 'retained'
              ? 'border-rose-500 ring-2 ring-rose-500/20 shadow-md'
              : 'border-slate-200 dark:border-slate-800 shadow-sm hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
              សិស្សត្រួតថ្នាក់ (&lt; {RE_EXAM_LABEL})
            </span>
            <span className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-500">
              <XCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black text-rose-500 mt-2.5">
            {stats.retained} <span className="text-sm font-medium text-slate-400">នាក់</span>
          </div>
          <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            ត្រូវរៀនឡើងវិញនៅកម្រិតថ្នាក់ដដែល
          </div>
        </button>
      </div>

      {/* ══════════ 3. PATH INDICATOR ══════════ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { grade: 10, step: 'កម្រិតទី ១', route: '១០ ➔ ១១', desc: 'ឡើងទៅថ្នាក់ទី ១១ (វិទ្យាសាស្ត្រ ឬ សង្គម)', activeStyle: 'bg-blue-50/70 dark:bg-blue-500/10 border-blue-400 text-blue-600 dark:text-blue-400', badgeStyle: 'bg-blue-100 dark:bg-blue-500/20' },
          { grade: 11, step: 'កម្រិតទី ២', route: '១១ ➔ ១២', desc: 'ឡើងទៅថ្នាក់ទី ១២ (ឆ្នាំត្រៀមប្រឡងបាក់ឌុប)', activeStyle: 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-400 text-emerald-600 dark:text-emerald-400', badgeStyle: 'bg-emerald-100 dark:bg-emerald-500/20' },
          { grade: 12, step: 'កម្រិតទី ៣', route: '១២ ➔ បាក់ឌុប', desc: 'មានសិទ្ធិប្រឡងសញ្ញាបត្រមធ្យមសិក្សាទុតិយភូមិ', activeStyle: 'bg-purple-50/70 dark:bg-purple-500/10 border-purple-400 text-purple-600 dark:text-purple-400', badgeStyle: 'bg-purple-100 dark:bg-purple-500/20' },
        ].map((item) => {
          const isCurrent = currentGrade === item.grade;
          return (
            <div key={item.grade} className={`p-4 rounded-xl border transition-all ${
              isCurrent
                ? `${item.activeStyle} shadow-sm`
                : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 opacity-65'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{item.step}</span>
                <span className={`px-2 py-0.5 rounded ${isCurrent ? item.badgeStyle : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  {item.route}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* ══════════ 4. MAIN WORKSPACE ══════════ */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" />
              <span>រៀបចំការដំឡើងថ្នាក់សិស្ស</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ជ្រើសរើសថ្នាក់បច្ចុប្បន្ន និងពិនិត្យបញ្ជីឈ្មោះសិស្សមុនពេលអនុម័ត
            </p>
          </div>
          <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-slate-50 dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold">
            <span className="text-blue-600 dark:text-blue-400">ថ្នាក់ {currentClassObj?.name || '10A'}</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {toClassId === 'graduated' ? '🎓 បាក់ឌុប' : `ថ្នាក់ ${targetClassObj?.name || '---'}`}
            </span>
          </div>
        </div>

        {/* Row 1: Class Selectors + Search + Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ថ្នាក់បច្ចុប្បន្ន <span className="text-rose-500">*</span>
            </label>
            <select
              value={fromClassId}
              onChange={(e) => setFromClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none cursor-pointer font-medium"
            >
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  ថ្នាក់ទី {c.grade_level} ({c.name}) {c.stream ? `- ${c.stream}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ថ្នាក់បន្ទាប់ <span className="text-rose-500">*</span>
            </label>
            <select
              value={toClassId}
              onChange={(e) => setToClassId(e.target.value)}
              disabled={currentGrade === 12}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none cursor-pointer font-medium disabled:opacity-80"
            >
              {currentGrade === 12 ? (
                <option value="graduated">🎓 មានសិទ្ធិប្រឡងបាក់ឌុប</option>
              ) : (
                <>
                  <option value="">-- ជ្រើសរើសថ្នាក់ថ្មី --</option>
                  {availableTargetClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      ថ្នាក់ទី {c.grade_level} ({c.name}) {c.stream ? `- ${c.stream}` : ''}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ស្វែងរកសិស្ស
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-blue-500 dark:text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="ឈ្មោះ ឬ អត្តលេខ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ចម្រាញ់តាមលទ្ធផល
            </label>
            <div className="relative">
              <Filter className="w-4 h-4 text-violet-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none cursor-pointer font-medium"
              >
                <option value="all">បង្ហាញទាំងអស់ ({students.length})</option>
                <option value="eligible">ជាប់ (≥ {PASS_LABEL})</option>
                <option value="re_exam">ប្រឡងសង ({RE_EXAM_LABEL} - {RE_EXAM_MAX_LABEL})</option>
                <option value="retained">ត្រួតថ្នាក់ (&lt; {RE_EXAM_LABEL})</option>
              </select>
            </div>
          </div>
        </div>

        {/* Row 2: Gender + Stream + Sort + Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ភេទ
            </label>
            <select
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none cursor-pointer font-medium"
            >
              <option value="all">ទាំងអស់</option>
              <option value="male">ប្រុស</option>
              <option value="female">ស្រី</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ស្ទ្រីម / ផ្នែក
            </label>
            <select
              value={filterStream}
              onChange={(e) => setFilterStream(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none cursor-pointer font-medium"
            >
              <option value="all">ទាំងអស់</option>
              {availableStreams.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
              {availableStreams.length === 0 && (
                <>
                  <option value="វិទ្យាសាស្ត្រ">វិទ្យាសាស្ត្រ</option>
                  <option value="វិទ្យាសាស្ត្រសង្គម">វិទ្យាសាស្ត្រសង្គម</option>
                  <option value="ថ្នាក់ទូទៅ">ថ្នាក់ទូទៅ</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              តម្រៀបតាម
            </label>
            <div className="relative">
              <ArrowDownUp className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none cursor-pointer font-medium"
              >
                <option value="name_asc">ឈ្មោះ (ក-ខ)</option>
                <option value="name_desc">ឈ្មោះ (ខ-ក)</option>
                <option value="score_desc">ពិន្ទុ (ខ្ពស់-ទាប)</option>
                <option value="score_asc">ពិន្ទុ (ទាប-ខ្ពស់)</option>
                <option value="code_asc">អត្តលេខ</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              សកម្មភាពរហ័ស
            </label>
            <button
              type="button"
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none cursor-pointer flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
                <span>Options</span>
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showOptionsMenu ? 'rotate-180' : ''}`} />
            </button>

            {showOptionsMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowOptionsMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-20 overflow-hidden">
                  <button onClick={() => { handleSelectEligibleOnly(); setShowOptionsMenu(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                    <UserCheck className="w-4 h-4 text-emerald-500" /> ជ្រើសតែសិស្សជាប់
                  </button>
                  <button onClick={() => { handleToggleSelectAll(); setShowOptionsMenu(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                    <ListChecks className="w-4 h-4 text-blue-500" />
                    {isAllFilteredSelected ? 'ដោះការជ្រើសរើស' : 'ជ្រើសទាំងអស់ដែលចម្រាញ់'}
                  </button>
                  <button onClick={() => { handleInvertSelection(); setShowOptionsMenu(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                    <RefreshCw className="w-4 h-4 text-violet-500" /> បញ្ច្រាសការជ្រើសរើស
                  </button>
                  <button onClick={() => { handleClearSelection(); setShowOptionsMenu(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                    <UserX className="w-4 h-4 text-rose-500" /> សម្អាតការជ្រើសរើស
                  </button>
                  <button onClick={() => { handleExportCSV(); setShowOptionsMenu(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                    <Download className="w-4 h-4 text-amber-500" /> ទាញយក CSV
                  </button>
                  {activeFilterCount > 0 && (
                    <button onClick={() => { resetAllFilters(); setShowOptionsMenu(false); }}
                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center gap-2.5">
                      <X className="w-4 h-4" /> សម្អាត Filter ទាំងអស់ ({activeFilterCount})
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Grade Distribution Bar */}
        {stats.total > 0 && (
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">ការចែកចាយនិទ្ទេស៖</span>
            {LETTER_GRADES.map((g) => {
              const count = gradeDistribution[g.letter];
              const pct = stats.total ? (count / stats.total) * 100 : 0;
              return (
                <span key={g.letter} className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-bold border ${g.chip}`}>
                  <span className="font-black">{g.letter}</span>
                  <span className="opacity-70">{count}</span>
                  <span className="opacity-50 text-[10px]">({pct.toFixed(0)}%)</span>
                </span>
              );
            })}
          </div>
        )}

        {/* ══════════ 5. TABLE ══════════ */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-slate-700 dark:bg-slate-900/70 text-white dark:text-slate-300 text-[12px] font-bold border-b border-slate-200 dark:border-slate-800">
                <th className="p-3.5 text-center w-12">
                  <button type="button" onClick={handleToggleSelectAll} className="p-1 rounded hover:bg-white/20 cursor-pointer">
                    {isAllFilteredSelected
                      ? <CheckSquare className="w-4 h-4 text-emerald-300" />
                      : <Square className="w-4 h-4 text-white/70" />}
                  </button>
                </th>
                <th className="p-3.5">អត្តលេខ</th>
                <th className="p-3.5">ឈ្មោះសិស្ស</th>
                <th className="p-3.5 text-center">ភេទ</th>
                <th className="p-3.5 text-center">ថ្នាក់</th>
                <th className="p-3.5 text-center">មធ្យមភាគ</th>
                <th className="p-3.5 text-center">និទ្ទេស</th>
                <th className="p-3.5 text-center">វត្តមាន</th>
                <th className="p-3.5 text-center">ការវាយតម្លៃ</th>
                <th className="p-3.5 text-center">ថ្នាក់បន្ទាប់</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {studentsLoading ? (
                <tr><td colSpan="10" className="p-10 text-center text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                  <span>កំពុងទាញយកបញ្ជីឈ្មោះសិស្ស...</span>
                </td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan="10" className="p-10 text-center text-slate-400">
                  <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                  <span>មិនមានទិន្នន័យសិស្សត្រូវនឹងលក្ខខណ្ឌទេ</span>
                </td></tr>
              ) : (
                filteredStudents.map((st) => {
                  const isSelected = selectedStudentIds.includes(st.id);
                  const score = Number(st.avg_score || 0);
                  const status = getPromotionStatus(score);
                  const isEligible = status === 'eligible';
                  const isReExam = status === 're_exam';
                  const letterGrade = getLetterGrade(score);

                  return (
                    <tr
                      key={st.id}
                      onClick={() => handleToggleStudent(st.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-emerald-50/50 dark:bg-emerald-500/10 hover:bg-emerald-50 dark:hover:bg-emerald-500/15'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="p-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => handleToggleStudent(st.id)} className="p-1 rounded cursor-pointer">
                          {isSelected
                            ? <CheckSquare className="w-4 h-4 text-emerald-500" />
                            : <Square className="w-4 h-4 text-slate-400" />}
                        </button>
                      </td>
                      <td className="p-3.5 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {st.student_code || st.student_id_card || `HSS${st.id}`}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-500 shrink-0" />
                          <div>
                            <div>{st.full_name_km || st.name || 'សិស្ស'}</div>
                            {st.full_name_en && (
                              <div className="text-[11px] text-slate-400 font-sans">{st.full_name_en}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-center text-xs text-slate-600 dark:text-slate-400">
                        {st.gender === 'female' || st.gender === 'ស្រី' ? 'ស្រី' : 'ប្រុស'}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                          {currentClassObj?.name || '10A'}
                        </span>
                      </td>
                      <td className="p-3.5 text-center font-mono font-bold">
                        <span className={isEligible ? 'text-emerald-600 dark:text-emerald-400' : isReExam ? 'text-amber-500' : 'text-rose-500'}>
                          {score.toFixed(1)}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-black border ${letterGrade.chip}`}>
                          {letterGrade.letter}
                        </span>
                      </td>
                      <td className="p-3.5 text-center text-xs font-medium text-slate-600 dark:text-slate-400">
                        {st.attendance_rate != null ? `${st.attendance_rate}%` : '—'}
                      </td>
                      <td className="p-3.5 text-center">
                        {isEligible ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" /> ជាប់
                          </span>
                        ) : isReExam ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
                            <AlertTriangle className="w-3.5 h-3.5" /> ប្រឡងសង
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
                            <XCircle className="w-3.5 h-3.5" /> ត្រួតថ្នាក់
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            <ArrowRight className="w-3.5 h-3.5" />
                            {toClassId === 'graduated' ? '🎓 បាក់ឌុប' : targetClassObj?.name || '---'}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">រក្សានៅដដែល</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ══════════ 6. ACTION FOOTER ══════════ */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            សិស្សបានជ្រើសរើស៖{' '}
            <strong className="text-emerald-600 dark:text-emerald-400 text-base font-bold">
              {selectedStudentIds.length}
            </strong>{' '}
            / {students.length} នាក់
            {selectedNotEligibleCount > 0 && (
              <span className="ml-2 text-xs text-amber-600 dark:text-amber-400 font-bold">
                (មិនជាប់ {selectedNotEligibleCount} នាក់)
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>

            <button
              type="button"
              onClick={handleOpenConfirm}
              disabled={promoting || selectedStudentIds.length === 0}
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>
                {currentGrade === 12
                  ? `បញ្ជូនឈ្មោះបាក់ឌុប (${selectedStudentIds.length})`
                  : `ដំឡើងថ្នាក់ (${selectedStudentIds.length})`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ══════════ 7. GUIDELINES ══════════ */}
      <div className="bg-white dark:bg-[#1e293b] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-500" />
          <span>គោលការណ៍វាយតម្លៃឡើងថ្នាក់កម្រិតវិទ្យាល័យ (ថ្នាក់ទី ១០ - ១២)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                ១. លក្ខខណ្ឌឡើងថ្នាក់ (ទី ១០ ➔ ១១ និង ទី ១១ ➔ ១២)
              </span>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">
                មធ្យមភាគចាប់ពី <strong className="text-emerald-600 font-mono">{PASS_LABEL}</strong> ឡើងទៅ (លើ {SCORE_SCALE})។
                ចន្លោះ <strong className="text-amber-500 font-mono">{RE_EXAM_LABEL} - {RE_EXAM_MAX_LABEL}</strong> ត្រូវប្រឡងសង។
                ក្រោម <strong className="text-rose-500 font-mono">{RE_EXAM_LABEL}</strong> ត្រូវត្រួតថ្នាក់។
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex gap-3">
            <GraduationCap className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                ២. ថ្នាក់ទី ១២ (ប្រឡងសញ្ញាបត្របាក់ឌុប)
              </span>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">
                សិស្សថ្នាក់ទី ១២ ដែលជាប់ការវាយតម្លៃប្រចាំឆ្នាំ <strong className="text-purple-600 dark:text-purple-400">«មានសិទ្ធិប្រឡងបាក់ឌុប»</strong>។
                ការបញ្ចប់ពិតប្រាកដ ត្រូវរង់ចាំលទ្ធផលប្រឡងសញ្ញាបត្រ។
              </p>
            </div>
          </div>
        </div>

        {/* Letter Grade Legend */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">និទ្ទេស (Letter Grade)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {LETTER_GRADES.map((g) => (
              <span key={g.letter} className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border ${g.chip}`}>
                <span className="font-black text-base">{g.letter}</span>
                <span>≥{(g.min * 100).toFixed(0)}% · {g.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════ 8. CONFIRM MODAL ══════════ */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">បញ្ជាក់ការដំឡើងថ្នាក់</h3>
              </div>
              <button onClick={() => setIsConfirmModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p>
                តើអ្នកពិតជាចង់ដំណើរការឡើងថ្នាក់សម្រាប់សិស្សចំនួន{' '}
                <strong className="text-emerald-600 dark:text-emerald-400 text-base">{selectedStudentIds.length} នាក់</strong> មែនទេ?
              </p>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
                <span className="text-blue-600 dark:text-blue-400">ពីថ្នាក់៖ {currentClassObj?.name}</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="text-emerald-600 dark:text-emerald-400">
                  ទៅ៖ {toClassId === 'graduated' ? '🎓 បាក់ឌុប' : `ថ្នាក់ ${targetClassObj?.name}`}
                </span>
              </div>
              {selectedNotEligibleCount > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>ព្រមាន៖ មានសិស្ស {selectedNotEligibleCount} នាក់ ដែលមធ្យមភាគក្រោម {PASS_LABEL}។ សូមពិនិត្យឡើងវិញមុនបញ្ជាក់។</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsConfirmModalOpen(false)} disabled={promoting}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[14px] font-semibold cursor-pointer">
                បោះបង់
              </button>
              <button type="button" onClick={executePromotion} disabled={promoting}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-bold shadow-sm hover:shadow-md active:scale-95 flex items-center gap-2 cursor-pointer">
                {promoting && <RefreshCw className="w-4 h-4 animate-spin" />}
                <span>យល់ព្រមដំឡើងថ្នាក់</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPromotion;