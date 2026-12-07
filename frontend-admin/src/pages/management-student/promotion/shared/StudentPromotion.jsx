import React, { useState, useEffect, useMemo } from 'react';
import { School, RefreshCw, BookOpen, ArrowRight, Download, GraduationCap, X } from 'lucide-react';
import { studentServicesService, API } from '../../../../services'; // កែpath តាមការពិតរបស់អ្នក

// Utils
import { DEFAULT_HIGH_SCHOOL_CLASSES, LETTER_GRADES, PASS_LABEL } from '../utils/constants';
import { getPromotionStatus, getLetterGrade } from '../utils/helpers';

// Components
import StatCards from '../components/ui/StatCards';
import PathIndicator from '../components/ui/PathIndicator';
import Guidelines from '../components/ui/Guidelines';
import FilterBar from '../components/ui/FilterBar';
import StudentTable from '../components/tables/StudentTable';
import PromotionConfirmModal from '../modals/PromotionConfirmModal';

const StudentPromotion = () => {
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [message, setMessage] = useState('');

  const [classrooms, setClassrooms] = useState([]);
  const [fromClassId, setFromClassId] = useState('');
  const [toClassId, setToClassId] = useState('');

  // Filters & Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterGender, setFilterGender] = useState('all');
  const [filterStream, setFilterStream] = useState('all');
  const [sortBy, setSortBy] = useState('name_asc');

  const [students, setStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
  };

  // កែសម្រួលឱ្យគាំទ្រថ្នាក់ទី ៧ ដល់ ១២
  const isValidGradeClass = (c) => {
    const grade = Number(c.grade_level || (c.name ? c.name.match(/\d+/)?.[0] : 0));
    return grade >= 7 && grade <= 12;
  };

  const loadClassrooms = async () => {
    try {
      const res = await API.get('/admin/classrooms');
      const list = res.data?.data || res.data || [];
      const validClasses = Array.isArray(list) ? list.filter(isValidGradeClass) : [];

      if (validClasses.length > 0) {
        validClasses.sort((a, b) => {
          const gd = Number(a.grade_level || 7) - Number(b.grade_level || 7);
          return gd !== 0 ? gd : (a.name || '').localeCompare(b.name || '');
        });
        setClassrooms(validClasses);
        setFromClassId((prev) => prev || String(validClasses[0].id));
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
      setSelectedStudentIds(list.filter((s) => getPromotionStatus(s.avg_score) === 'eligible').map((s) => s.id));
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

  const currentClassObj = useMemo(() => classrooms.find((c) => String(c.id) === String(fromClassId)), [classrooms, fromClassId]);
  const currentGrade = Number(currentClassObj?.grade_level || (currentClassObj?.name?.match(/\d+/)?.[0] ?? 10));

  // កែសម្រួលឱ្យស្វែងរកថ្នាក់បន្ទាប់ដោយស្វ័យប្រវត្ត (ឧ. ៧ ទៅ ៨, ១១ ទៅ ១២)
  const availableTargetClasses = useMemo(() => {
    if (currentGrade >= 7 && currentGrade < 12) {
      return classrooms.filter((c) => Number(c.grade_level) === currentGrade + 1);
    }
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
    const count = (k) => students.filter((s) => getPromotionStatus(Number(s.avg_score || 0)) === k).length;
    const eligible = count('eligible');
    return { total, eligible, reExam: count('re_exam'), retained: count('retained'), pct: total ? ((eligible / total) * 100).toFixed(1) : '0.0' };
  }, [students]);

  const gradeDistribution = useMemo(() => {
    const dist = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
    students.forEach((s) => { dist[getLetterGrade(Number(s.avg_score || 0)).letter]++; });
    return dist;
  }, [students]);

  const availableStreams = useMemo(() => {
    const set = new Set();
    students.forEach((s) => { if (s.stream) set.add(s.stream); });
    return Array.from(set);
  }, [students]);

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
        default: return (a.full_name_km || a.name || '').localeCompare(b.full_name_km || b.name || '');
      }
    });
    return result;
  }, [students, searchQuery, filterStatus, filterGender, filterStream, sortBy]);

  const selectedNotEligibleCount = useMemo(
    () => students.filter((s) => selectedStudentIds.includes(s.id) && getPromotionStatus(Number(s.avg_score || 0)) !== 'eligible').length,
    [students, selectedStudentIds]
  );

  // Handlers
  const handleToggleSelectAll = () => {
    const filteredIds = filteredStudents.map((s) => s.id);
    const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selectedStudentIds.includes(id));
    if (allSelected) setSelectedStudentIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    else setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
  };

  const handleToggleStudent = (id) => {
    setSelectedStudentIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const handleSelectEligibleOnly = () => {
    setSelectedStudentIds(filteredStudents.filter((s) => getPromotionStatus(Number(s.avg_score || 0)) === 'eligible').map((s) => s.id));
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

  const handleExportCSV = () => {
    if (filteredStudents.length === 0) return showMsg('❌ គ្មានទិន្នន័យសម្រាប់ទាញយក');
    const rows = [
      ['អត្តលេខ', 'ឈ្មោះ', 'ភេទ', 'ថ្នាក់', 'មធ្យមភាគ', 'និទ្ទេស', 'វត្តមាន', 'ការវាយតម្លៃ'],
      ...filteredStudents.map((s) => {
        const score = Number(s.avg_score || 0);
        const status = getPromotionStatus(score);
        return [
          s.student_code || s.student_id_card || `HSS${s.id}`, s.full_name_km || s.name || '',
          s.gender === 'female' || s.gender === 'ស្រី' ? 'ស្រី' : 'ប្រុស', currentClassObj?.name || '',
          score.toFixed(1), getLetterGrade(score).letter, s.attendance_rate != null ? `${s.attendance_rate}%` : '',
          status === 'eligible' ? 'ជាប់' : status === 're_exam' ? 'ប្រឡងសង' : 'ត្រួតថ្នាក់',
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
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

  const isAllFilteredSelected = filteredStudents.length > 0 && filteredStudents.every((s) => selectedStudentIds.includes(s.id));
  const activeFilterCount = (filterStatus !== 'all' ? 1 : 0) + (filterGender !== 'all' ? 1 : 0) + (filterStream !== 'all' ? 1 : 0) + (searchQuery ? 1 : 0);

  const resetAllFilters = () => {
    setFilterStatus('all');
    setFilterGender('all');
    setFilterStream('all');
    setSearchQuery('');
    setSortBy('name_asc');
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 pb-16">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 border border-emerald-100 dark:border-emerald-500/20 shadow-sm mt-0.5">
            <School className="w-5 h-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">ការឡើងថ្នាក់សិស្ស</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                ថ្នាក់ទី ៧ ដល់ ១២
              </span>
            </div>
            <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
              ប្រព័ន្ធវាយតម្លៃ និងដំឡើងថ្នាក់កម្រិតមធ្យមសិក្សា (វិទ្យាល័យ ហ៊ុន សែន ស្នួល)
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
          message.includes('✅') ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
        }`}>
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="opacity-70 hover:opacity-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* 2. STAT CARDS */}
      <StatCards stats={stats} filterStatus={filterStatus} setFilterStatus={setFilterStatus} />

      {/* 3. PATH INDICATOR */}
      <PathIndicator currentGrade={currentGrade} />

      {/* 4. MAIN WORKSPACE */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" /><span>រៀបចំការដំឡើងថ្នាក់សិស្ស</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">ជ្រើសរើសថ្នាក់បច្ចុប្បន្ន និងពិនិត្យបញ្ជីឈ្មោះសិស្សមុនពេលអនុម័ត</p>
          </div>
          <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-slate-50 dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold">
            <span className="text-blue-600 dark:text-blue-400">ថ្នាក់ {currentClassObj?.name || '10A'}</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {toClassId === 'graduated' ? '🎓 បាក់ឌុប' : `ថ្នាក់ ${targetClassObj?.name || '---'}`}
            </span>
          </div>
        </div>

        <FilterBar
          classrooms={classrooms} fromClassId={fromClassId} setFromClassId={setFromClassId} toClassId={toClassId} setToClassId={setToClassId}
          currentGrade={currentGrade} availableTargetClasses={availableTargetClasses}
          searchQuery={searchQuery} setSearchQuery={setSearchQuery} filterStatus={filterStatus} setFilterStatus={setFilterStatus}
          filterGender={filterGender} setFilterGender={setFilterGender} filterStream={filterStream} setFilterStream={setFilterStream}
          sortBy={sortBy} setSortBy={setSortBy} students={students} availableStreams={availableStreams}
          showOptionsMenu={showOptionsMenu} setShowOptionsMenu={setShowOptionsMenu} activeFilterCount={activeFilterCount} resetAllFilters={resetAllFilters}
          handleSelectEligibleOnly={handleSelectEligibleOnly} handleToggleSelectAll={handleToggleSelectAll} isAllFilteredSelected={isAllFilteredSelected}
          handleInvertSelection={handleInvertSelection} handleClearSelection={handleClearSelection} handleExportCSV={handleExportCSV}
        />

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

        {/* 5. TABLE */}
        <StudentTable
          students={filteredStudents} loading={studentsLoading} selectedStudentIds={selectedStudentIds}
          handleToggleStudent={handleToggleStudent} handleToggleSelectAll={handleToggleSelectAll}
          isAllFilteredSelected={isAllFilteredSelected} currentClassObj={currentClassObj} targetClassObj={targetClassObj} toClassId={toClassId}
        />

        {/* 6. ACTION FOOTER */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            សិស្សបានជ្រើសរើស៖ <strong className="text-emerald-600 dark:text-emerald-400 text-base font-bold">{selectedStudentIds.length}</strong> / {students.length} នាក់
            {selectedNotEligibleCount > 0 && <span className="ml-2 text-xs text-amber-600 dark:text-amber-400 font-bold">(មិនជាប់ {selectedNotEligibleCount} នាក់)</span>}
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button type="button" onClick={handleExportCSV} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              type="button" onClick={handleOpenConfirm} disabled={promoting || selectedStudentIds.length === 0}
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>{currentGrade === 12 ? `បញ្ជូនឈ្មោះបាក់ឌុប (${selectedStudentIds.length})` : `ដំឡើងថ្នាក់ (${selectedStudentIds.length})`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7. GUIDELINES */}
      <Guidelines />

      {/* 8. CONFIRM MODAL */}
      <PromotionConfirmModal
        isOpen={isConfirmModalOpen} onClose={() => setIsConfirmModalOpen(false)} onConfirm={executePromotion}
        promoting={promoting} selectedCount={selectedStudentIds.length} currentClassObj={currentClassObj}
        targetClassObj={targetClassObj} toClassId={toClassId} selectedNotEligibleCount={selectedNotEligibleCount}
      />
    </div>
  );
};

export default StudentPromotion;