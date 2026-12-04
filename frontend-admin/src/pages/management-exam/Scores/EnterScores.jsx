import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  PenLine, List, Lock, Download, Search, Save, Unlock, CheckCircle2,
  AlertCircle, Users, BookOpen, ShieldAlert, RotateCcw, Keyboard, ClipboardPaste,
  Zap, CheckSquare, Square, X, FileSpreadsheet, Upload, FileDown,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import API from '../../../services/api';
import { useApp } from '../../../context/AppContext';

const VALID_TABS = ['batch', 'list', 'lock'];

const MONTHS = [
  { id: 1, km: 'មករា', en: 'Jan' }, { id: 2, km: 'កុម្ភៈ', en: 'Feb' },
  { id: 3, km: 'មីនា', en: 'Mar' }, { id: 4, km: 'មេសា', en: 'Apr' },
  { id: 5, km: 'ឧសភា', en: 'May' }, { id: 6, km: 'មិថុនា', en: 'Jun' },
  { id: 7, km: 'កក្កដា', en: 'Jul' }, { id: 8, km: 'សីហា', en: 'Aug' },
  { id: 9, km: 'កញ្ញា', en: 'Sep' }, { id: 10, km: 'តុលា', en: 'Oct' },
  { id: 11, km: 'វិច្ឆិកា', en: 'Nov' }, { id: 12, km: 'ធ្នូ', en: 'Dec' },
];

const Grades = ({ embedded = false }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useApp();

  const tabFromUrl = embedded ? null : searchParams.get('tab');
  const initialTab = VALID_TABS.includes(tabFromUrl) ? tabFromUrl : 'batch';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (embedded) return;
    const nextTab = VALID_TABS.includes(tabFromUrl) ? tabFromUrl : 'batch';
    setActiveTab(nextTab);
  }, [tabFromUrl, embedded]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (!embedded) setSearchParams({ tab }, { replace: true });
  };

  const [classrooms, setClassrooms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [gradingRules, setGradingRules] = useState([]);
  const [loadingMaster, setLoadingMaster] = useState(true);
  const [masterError, setMasterError] = useState('');

  // Tab 1 state
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('semester_1');
  const [selectedMonth, setSelectedMonth] = useState('1');
  
  const [isSemesterMode, setIsSemesterMode] = useState(false); 

  const [classStudents, setClassStudents] = useState([]);
  const [scores, setScores] = useState({});
  const [lockedStudents, setLockedStudents] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [savingBatch, setSavingBatch] = useState(false);
  const [batchMessage, setBatchMessage] = useState({ type: '', text: '' });

  // Quick Entry state
  const [quickStudentId, setQuickStudentId] = useState('');
  const [quickScores, setQuickScores] = useState({});
  const [existingGrades, setExistingGrades] = useState({});
  const [loadingQuickGrades, setLoadingQuickGrades] = useState(false);

  // Bulk selection state
  const [selectedStudents, setSelectedStudents] = useState({});
  const [bulkScore, setBulkScore] = useState('');

  // Search
  const [studentSearch, setStudentSearch] = useState('');

  // Refs
  const scoreInputRefs = useRef([]);
  const rowRefs = useRef({});

  // Tab 2 state (List)
  const [gradesList, setGradesList] = useState([]);
  const [listStudents, setListStudents] = useState([]); // 🌟 NEW: Store all students for the list tab
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [listError, setListError] = useState('');

  // Tab 3 state
  const [lockYear, setLockYear] = useState('');
  const [lockMonth, setLockMonth] = useState('1');
  const [lockClass, setLockClass] = useState('');
  const [locking, setLocking] = useState(false);
  const [lockMessage, setLockMessage] = useState({ type: '', text: '' });

  const getStudentName = useCallback(
    (student) => {
      if (!student) return '—';
      if (lang === 'en') return student.full_name_en || student.full_name_km || '—';
      return student.full_name_km || student.full_name_en || '—';
    },
    [lang]
  );

  const getGradeInfo = (score) => {
    const value = Number(score);
    const classroom = classrooms.find((item) => String(item.id) === String(selectedClass));
    const levelGroup = Number(classroom?.grade_level) <= 9
      ? 'lower_secondary'
      : 'upper_secondary';
    const levelGroups = [9, 12].includes(Number(classroom?.grade_level))
      ? ['diploma', levelGroup, 'all']
      : [levelGroup, 'all'];
    const rule = gradingRules
      .filter((item) =>
        item.is_active !== false &&
        levelGroups.includes(item.level_group)
      )
      .sort((a, b) =>
        levelGroups.indexOf(a.level_group) - levelGroups.indexOf(b.level_group) ||
        Number(b.min_score) - Number(a.min_score)
      )
      .find((item) => value >= Number(item.min_score) && value <= Number(item.max_score));

    if (rule) {
      const styles = {
        A: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
        B: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
        C: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300',
        D: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
        E: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        F: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300',
      };
      return { letter: rule.grade, label: rule.label_km, style: styles[rule.grade] || styles.F };
    }

    if (value >= 85) return { letter: 'A', label: 'Excellent', style: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' };
    if (value >= 75) return { letter: 'B', label: 'Very Good', style: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' };
    if (value >= 65) return { letter: 'C', label: 'Good', style: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300' };
    if (value >= 55) return { letter: 'D', label: 'Fair', style: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' };
    if (value >= 50) return { letter: 'E', label: 'Average', style: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' };
    return { letter: 'F', label: 'Fail', style: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300' };
  };

  const getOverallGrade = (row) => {
    let weightedTotal = 0;
    let totalWeight = 0;

    subjects.forEach((subject) => {
      const score = row.grades[subject.id];
      if (score === undefined || score === null || score === '') return;
      const numericScore = Number(score);
      if (!Number.isFinite(numericScore)) return;

      const subjectWeight = Number(subject.coefficient);
      const weight = subjectWeight > 0 ? subjectWeight : 1;
      weightedTotal += numericScore * weight;
      totalWeight += weight;
    });

    if (totalWeight === 0) return null;

    const average = weightedTotal / totalWeight;
    return { average, ...getGradeInfo(average) };
  };

  // Fetch Master Data
  useEffect(() => {
    let isMounted = true;
    const fetchMasterData = async () => {
      setLoadingMaster(true);
      setMasterError('');
      try {
        const [cRes, sRes, yRes, gradingRes, semestersRes] = await Promise.all([
          API.get('/admin/classrooms'),
          API.get('/admin/subjects'),
          API.get('/admin/academic-years'),
          API.get('/admin/grading-rules'),
          API.get('/admin/semesters'),
        ]);
        if (!isMounted) return;
        const cData = cRes.data?.data ?? cRes.data ?? [];
        const sData = sRes.data?.data ?? sRes.data ?? [];
        const yData = yRes.data?.data ?? yRes.data ?? [];
        const classroomsArr = Array.isArray(cData) ? cData : [];
        const subjectsArr = Array.isArray(sData) ? sData : [];
        const yearsArr = Array.isArray(yData) ? yData : [];

        setClassrooms(classroomsArr);
        setSubjects(subjectsArr);
        setAcademicYears(yearsArr);
        setGradingRules(Array.isArray(gradingRes.data) ? gradingRes.data : []);
        const semesterRows = Array.isArray(semestersRes.data) ? semestersRes.data : [];
        const activeSemesters = semesterRows.filter((semester) => semester.is_active !== false);
        setSemesters(semesterRows);
        if (activeSemesters.length > 0) {
          setSelectedSemester((current) =>
            activeSemesters.some((semester) => semester.code === current)
              ? current
              : activeSemesters[0].code
          );
        }

        if (classroomsArr.length > 0) setSelectedClass(String(classroomsArr[0].id));
        if (subjectsArr.length > 0) setSelectedSubject(String(subjectsArr[0].id));
        if (yearsArr.length > 0) {
          const defaultYearId = String(yearsArr[0].id);
          setSelectedYear(defaultYearId);
          setLockYear(defaultYearId);
          setFilterYear(defaultYearId);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Failed to load master data', err);
        setMasterError(err.response?.data?.message || 'មិនអាចទាញយកទិន្នន័យមូលដ្ឋានបានទេ');
      } finally {
        if (isMounted) setLoadingMaster(false);
      }
    };
    fetchMasterData();
    return () => { isMounted = false; };
  }, []);

  // Reset selections when loading new students
  const resetBatchSelections = () => {
    setQuickStudentId('');
    setQuickScores({});
    setExistingGrades({});
    setSelectedStudents({});
    setBulkScore('');
    setStudentSearch('');
    rowRefs.current = {};
  };

  // Load Students for Batch Entry
  const handleLoadStudentsForBatch = async () => {
    if (!selectedClass) {
      setBatchMessage({ type: 'error', text: 'សូមជ្រើសរើសថ្នាក់រៀនជាមុនសិន!' });
      return;
    }
    setLoadingStudents(true);
    setBatchMessage({ type: '', text: '' });
    setClassStudents([]);
    setScores({});
    setLockedStudents({});
    resetBatchSelections();

    try {
      const res = await API.get('/admin/students', {
        params: {
          classroom_id: selectedClass,
          subject_id: selectedSubject,
          academic_year_id: selectedYear,
          semester: selectedSemester,
          month: isSemesterMode ? undefined : selectedMonth, 
        },
      });

      const list = res.data?.data ?? (Array.isArray(res.data) ? res.data : []);
      const studentsArr = Array.isArray(list) ? list : [];
      setClassStudents(studentsArr);

      const initialScores = {};
      const initialLocked = {};

      studentsArr.forEach((st) => {
        const existingScore = st.grade?.score ?? st.existing_score ?? st.score ?? '';
        initialScores[st.id] = existingScore !== null && existingScore !== undefined
          ? String(existingScore) : '';
        initialLocked[st.id] = Boolean(st.grade?.is_locked ?? st.is_locked);
      });

      setScores(initialScores);
      setLockedStudents(initialLocked);

      if (studentsArr.length === 0) {
        setBatchMessage({ type: 'info', text: 'មិនមានសិស្សក្នុងថ្នាក់រៀននេះទេ' });
      } else {
        const firstUnlocked = studentsArr.find((st) => !initialLocked[st.id]);
        if (firstUnlocked) {
          setQuickStudentId(String(firstUnlocked.id));
          fetchQuickGrades(firstUnlocked.id);
        }
      }
    } catch (err) {
      setBatchMessage({
        type: 'error',
        text: err.response?.data?.message || 'មិនអាចទាញយកបញ្ជីសិស្សបានទេ',
      });
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchQuickGrades = async (studentId) => {
    if (!studentId) return;
    setLoadingQuickGrades(true);
    setQuickScores({});
    setExistingGrades({});
    try {
      const res = await API.get(`/admin/students/${studentId}/grades`, {
        params: {
          academic_year_id: selectedYear,
          semester: selectedSemester,
          month: isSemesterMode ? undefined : selectedMonth, 
        }
      });
      const gradesData = res.data?.data || [];
      const gradeMap = {};
      gradesData.forEach(g => {
        gradeMap[g.subject_id] = g.score;
      });
      setExistingGrades(gradeMap);

      const initialQuickScores = {};
      subjects.forEach(sub => {
        if (gradeMap[sub.id] !== undefined) {
          initialQuickScores[sub.id] = String(gradeMap[sub.id]);
        }
      });
      setQuickScores(initialQuickScores);

    } catch (error) {
      console.log("មិនអាចទាញយកពិន្ទុចាស់បានទេ", error);
    } finally {
      setLoadingQuickGrades(false);
      setTimeout(() => {
        const firstInput = document.getElementById('quick-score-input-0');
        if (firstInput) firstInput.focus();
      }, 100);
    }
  };

  const handleScoreChange = (studentId, val) => {
    if (lockedStudents[studentId]) return;
    setScores((prev) => ({ ...prev, [studentId]: val }));
  };

  const handleQuickStudentChange = (id) => {
    setQuickStudentId(id);
    if (id) {
      fetchQuickGrades(id);
    } else {
      setQuickScores({});
      setExistingGrades({});
    }
  };

  const handleQuickSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!quickStudentId) {
      setBatchMessage({ type: 'error', text: 'សូមជ្រើសរើសសិស្សជាមុនសិន' });
      return;
    }
    if (lockedStudents[quickStudentId]) {
      setBatchMessage({ type: 'error', text: 'សិស្សនេះត្រូវបានចាក់សោរួចហើយ' });
      return;
    }

    const gradesPayload = [];
    let hasError = false;
    let errorMsg = '';

    subjects.forEach((sub) => {
      const val = quickScores[sub.id];
      if (val !== '' && val !== undefined && val !== null) {
        const num = Number(val);
        if (Number.isNaN(num) || num < 0 || num > 100) {
          hasError = true;
          errorMsg = `ពិន្ទុមុខវិជ្ជា ${sub.name} មិនត្រឹមត្រូវ (ត្រូវនៅចន្លោះ 0-100)`;
          return;
        }
        gradesPayload.push({
          student_id: parseInt(quickStudentId),
          subject_id: sub.id,
          score: num
        });
      }
    });

    if (hasError) {
      setBatchMessage({ type: 'error', text: errorMsg });
      return;
    }

    if (gradesPayload.length === 0) {
      setBatchMessage({ type: 'error', text: 'សូមបញ្ចូលពិន្ទុយ៉ាងហោចណាស់មួយមុខវិជ្ជា' });
      return;
    }

    setSavingBatch(true);
    setBatchMessage({ type: '', text: '' });
    try {
      const res = await API.post('/admin/grades/batch', {
        classroom_id: parseInt(selectedClass, 10),
        academic_year_id: parseInt(selectedYear, 10),
        month: isSemesterMode ? null : parseInt(selectedMonth, 10),
        semester: selectedSemester,
        grades: gradesPayload,
      });

      setBatchMessage({
        type: 'success',
        text: res.data?.message || `រក្សាទុកពិន្ទុសិស្ស ${getStudentName(classStudents.find(s => String(s.id) === quickStudentId))} បានជោគជ័យ!`,
      });

      setScores(prev => {
        const next = { ...prev };
        gradesPayload.forEach(g => {
          if (String(g.subject_id) === selectedSubject) {
            next[g.student_id] = String(g.score);
          }
        });
        return next;
      });

    } catch (err) {
      setBatchMessage({
        type: 'error',
        text: err.response?.data?.message || 'បរាជ័យក្នុងការរក្សាទុកពិន្ទុ',
      });
    } finally {
      setSavingBatch(false);
    }
  };

  const filteredStudents = useMemo(() => {
    if (!studentSearch.trim()) return classStudents;
    const q = studentSearch.toLowerCase();
    return classStudents.filter((st) =>
      (st.full_name_km || '').toLowerCase().includes(q) ||
      (st.full_name_en || '').toLowerCase().includes(q) ||
      (st.student_code || '').toLowerCase().includes(q)
    );
  }, [classStudents, studentSearch]);

  const unlockedStudents = useMemo(
    () => classStudents.filter((st) => !lockedStudents[st.id]),
    [classStudents, lockedStudents]
  );

  const allSelected =
    unlockedStudents.length > 0 &&
    unlockedStudents.every((st) => selectedStudents[st.id]);

  const selectedCount = Object.keys(selectedStudents).filter(
    (id) => selectedStudents[id] && !lockedStudents[id]
  ).length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedStudents({});
    } else {
      const next = {};
      unlockedStudents.forEach((st) => { next[st.id] = true; });
      setSelectedStudents(next);
    }
  };

  const toggleSelectStudent = (id) => {
    if (lockedStudents[id]) return;
    setSelectedStudents((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBulkApply = () => {
    const ids = Object.keys(selectedStudents).filter(
      (id) => selectedStudents[id] && !lockedStudents[id]
    );
    if (ids.length === 0) {
      setBatchMessage({ type: 'error', text: 'សូមធីកជ្រើសរើសសិស្សយ៉ាងហោចណាស់ម្នាក់' });
      return;
    }
    const num = Number(bulkScore);
    if (bulkScore === '' || Number.isNaN(num) || num < 0 || num > 100) {
      setBatchMessage({ type: 'error', text: 'ពិន្ទុត្រូវនៅចន្លោះ 0 ដល់ 100' });
      return;
    }
    setScores((prev) => {
      const next = { ...prev };
      ids.forEach((id) => { next[id] = String(num); });
      return next;
    });
    setBatchMessage({
      type: 'success',
      text: `បានដាក់ពិន្ទុ ${num} ដល់សិស្ស ${ids.length} នាក់`,
    });
    setSelectedStudents({});
    setBulkScore('');
  };

  const handleScoreKeyDown = (e, idx) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const dir = e.shiftKey ? -1 : 1;
    const list = filteredStudents;
    for (let i = idx + dir; i >= 0 && i < list.length; i += dir) {
      if (!lockedStudents[list[i].id] && scoreInputRefs.current[i]) {
        scoreInputRefs.current[i].focus();
        scoreInputRefs.current[i].select();
        return;
      }
    }
  };

  const handleScorePaste = (e, startIdx) => {
    const pasted = e.clipboardData.getData('text');
    if (!pasted.includes('\n')) return;
    e.preventDefault();
    const values = pasted
      .split(/\r?\n/)
      .map((line) => line.split(/[\t,;]/)[0].trim())
      .filter((v) => v !== '');
    if (values.length === 0) return;

    const list = filteredStudents;
    setScores((prev) => {
      const next = { ...prev };
      let vi = 0;
      for (let i = startIdx; i < list.length && vi < values.length; i++) {
        const st = list[i];
        if (lockedStudents[st.id]) continue;
        const num = Number(values[vi++]);
        if (!Number.isNaN(num) && num >= 0 && num <= 100) {
          next[st.id] = String(num);
        }
      }
      return next;
    });
    setBatchMessage({
      type: 'success',
      text: `បានបិទភ្ជាប់ពិន្ទុ ${values.length} ជួរចាប់ពីជួរទី ${startIdx + 1}`,
    });
  };

  const getScoreColorClass = (val) => {
    if (val === '' || val === null || val === undefined)
      return 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white';
    const num = Number(val);
    if (Number.isNaN(num))
      return 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white';
    if (num < 50)
      return 'border-rose-400 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300';
    return 'border-emerald-400 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300';
  };

  const filledStats = useMemo(() => {
    let filled = 0, passed = 0, failed = 0, locked = 0;
    classStudents.forEach((st) => {
      if (lockedStudents[st.id]) { locked++; filled++; return; }
      const val = scores[st.id];
      if (val !== '' && val !== undefined && val !== null) {
        const num = Number(val);
        if (!Number.isNaN(num)) {
          filled++;
          if (num >= 50) passed++; else failed++;
        }
      }
    });
    return { filled, passed, failed, locked, total: classStudents.length };
  }, [scores, lockedStudents, classStudents]);

  const handleClearAll = () => {
    if (!window.confirm('តើអ្នកប្រាកដជាចង់សម្អាតពិន្ទុទាំងអស់មែនទេ?')) return;
    const next = {};
    classStudents.forEach((st) => {
      if (!lockedStudents[st.id]) next[st.id] = '';
    });
    setScores((prev) => ({ ...prev, ...next }));
    setSelectedStudents({});
    setQuickScores({});
  };

  const handleSubmitBatch = async (e) => {
    e.preventDefault();
    if (classStudents.length === 0) {
      setBatchMessage({ type: 'error', text: 'មិនមានសិស្សដើម្បីបញ្ចូលពិន្ទុទេ!' });
      return;
    }

    const gradesPayload = [];
    for (const st of classStudents) {
      if (lockedStudents[st.id]) continue;
      const rawVal = scores[st.id];
      if (rawVal === '' || rawVal === undefined || rawVal === null) continue;
      const trimmed = String(rawVal).trim();
      const num = Number(trimmed);
      if (trimmed === '' || Number.isNaN(num) || num < 0 || num > 100) {
        setBatchMessage({
          type: 'error',
          text: `ពិន្ទុរបស់សិស្ស ${getStudentName(st)} (${st.student_code}) មិនត្រឹមត្រូវ (ត្រូវនៅចន្លោះពី 0 ដល់ 100)`,
        });
        rowRefs.current[st.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      gradesPayload.push({ student_id: st.id, subject_id: parseInt(selectedSubject, 10), score: Math.round(num * 100) / 100 });
    }

    if (gradesPayload.length === 0) {
      setBatchMessage({ type: 'error', text: 'សូមបញ្ចូលពិន្ទុយ៉ាងហោចណាស់សិស្សម្នាក់ដែលមិនទាន់ចាក់សោ!' });
      return;
    }

    setSavingBatch(true);
    setBatchMessage({ type: '', text: '' });
    try {
      const res = await API.post('/admin/grades/batch', {
        classroom_id: parseInt(selectedClass, 10),
        subject_id: parseInt(selectedSubject, 10),
        academic_year_id: parseInt(selectedYear, 10),
        month: isSemesterMode ? null : parseInt(selectedMonth, 10),
        semester: selectedSemester,
        grades: gradesPayload,
      });
      setBatchMessage({
        type: 'success',
        text: res.data?.message || `រក្សាទុកពិន្ទុសិស្ស ${gradesPayload.length} នាក់បានជោគជ័យ!`,
      });
    } catch (err) {
      setBatchMessage({
        type: 'error',
        text: err.response?.data?.message || 'បរាជ័យក្នុងការរក្សាទុកពិន្ទុ',
      });
    } finally {
      setSavingBatch(false);
    }
  };

  const handleExportBatchScores = () => {
    if (classStudents.length === 0) {
      setBatchMessage({ type: 'error', text: 'មិនមានសិស្សដើម្បីនាំចេញទេ' });
      return;
    }
    try {
      const subjectName = subjects.find((s) => String(s.id) === selectedSubject)?.name || '';
      const headers = ['ល.រ', 'អត្តលេខ', 'ឈ្មោះខ្មែរ', 'ឈ្មោះឡាតាំង', 'ភេទ', 'ពិន្ទុ', 'ស្ថានភាព'];
      const rows = filteredStudents.map((st, idx) => [
        idx + 1,
        st.student_code || '',
        st.full_name_km || '',
        st.full_name_en || '',
        st.gender === 'F' ? 'ស្រី' : 'ប្រុស',
        lockedStudents[st.id] ? (scores[st.id] || '') : (scores[st.id] ?? ''),
        lockedStudents[st.id] ? 'ចាក់សោ' : 'អាចកែ',
      ]);
      const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
      worksheet['!cols'] = [{ wch: 6 }, { wch: 14 }, { wch: 24 }, { wch: 24 }, { wch: 8 }, { wch: 10 }, { wch: 12 }];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Batch');
      const className = classrooms.find((c) => String(c.id) === selectedClass)?.name || 'class';
      const semesterInfo = semesters.find((semester) => semester.code === selectedSemester);
      const semesterName = lang === 'en' ? semesterInfo?.name_en : semesterInfo?.name_km;
      const monthName = isSemesterMode
        ? (semesterName || selectedSemester)
        : (MONTHS.find((m) => String(m.id) === selectedMonth)?.en || selectedMonth);
      XLSX.writeFile(workbook, `batch_${className}_${subjectName}_${monthName}.xlsx`);
      setBatchMessage({ type: 'success', text: `នាំចេញពិន្ទុ ${rows.length} នាក់បានជោគជ័យ!` });
    } catch (err) {
      console.error(err);
      setBatchMessage({ type: 'error', text: 'បរាជ័យក្នុងការនាំចេញ' });
    }
  };

  const handleDownloadTemplate = () => {
    try {
      const templateRows = classStudents.length > 0
        ? classStudents.map((st) => [st.student_code, getStudentName(st), '', ''])
        : [['STD001', 'ឈ្មោះសិស្ស', '', '']];

      const headers = ['អត្តលេខ', 'ឈ្មោះសិស្ស', 'ពិន្ទុ', 'ចំណាំ'];
      const worksheet = XLSX.utils.aoa_to_sheet([headers, ...templateRows]);
      worksheet['!cols'] = [{ wch: 14 }, { wch: 24 }, { wch: 12 }, { wch: 24 }];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
      XLSX.writeFile(workbook, 'grade_import_template.xlsx');
    } catch (err) {
      console.error('Template failed', err);
      setBatchMessage({ type: 'error', text: 'បរាជ័យក្នុងការបង្កើត template' });
    }
  };

  const handleImportExcel = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (classStudents.length === 0) {
      setBatchMessage({ type: 'error', text: 'សូមទាញយកបញ្ជីសិស្សជាមុនសិន មុននឹងនាំចូលពិន្ទុ' });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (jsonRows.length < 2) {
          setBatchMessage({ type: 'error', text: 'ឯកសារ Excel ទទេ ឬមិនត្រឹមត្រូវ' });
          e.target.value = '';
          return;
        }

        const dataRows = jsonRows.slice(1).filter((row) => row[0] !== '' && row[0] !== null);

        const codeToStudent = {};
        classStudents.forEach((st) => {
          codeToStudent[String(st.student_code).trim().toLowerCase()] = st;
        });

        const updates = {};
        let matched = 0;
        let skipped = 0;
        let invalid = 0;

        dataRows.forEach((row) => {
          const code = String(row[0] ?? '').trim().toLowerCase();
          const rawScore = row[2];
          const st = codeToStudent[code];

          if (!st) { skipped++; return; }
          if (lockedStudents[st.id]) { skipped++; return; }

          if (rawScore === '' || rawScore === null || rawScore === undefined) return;

          const num = Number(rawScore);
          if (Number.isNaN(num) || num < 0 || num > 100) { invalid++; return; }

          updates[st.id] = String(num);
          matched++;
        });

        if (Object.keys(updates).length === 0) {
          setBatchMessage({
            type: 'error',
            text: `មិនមានពិន្ទុត្រឹមត្រូវដើម្បីនាំចូល (រំលង: ${skipped}, ខុស: ${invalid})`,
          });
        } else {
          setScores((prev) => ({ ...prev, ...updates }));
          setBatchMessage({
            type: 'success',
            text: `នាំចូលបាន ${matched} ពិន្ទុ (រំលង: ${skipped}, មិនត្រឹមត្រូវ: ${invalid}) — សូមចុច "រក្សាទុកពិន្ទុទាំងអស់" ដើម្បីរក្សាទុក`,
          });
        }
      } catch (err) {
        console.error('Import failed', err);
        setBatchMessage({ type: 'error', text: 'បរាជ័យក្នុងការអានឯកសារ Excel' });
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // 🌟 Fetch Grades List (Now also fetches Students to merge)
  const fetchGradesList = useCallback(async () => {
    setLoadingGrades(true);
    setListError('');
    try {
      // Laravel paginates this endpoint (20 records by default). Load every
      // page so the pivot below can include all students and all subjects.
      const params = { per_page: 100 };
      if (filterClass) params.classroom_id = filterClass;
      if (filterSubject) params.subject_id = filterSubject;
      if (filterYear) params.academic_year_id = filterYear;
      if (filterMonth) params.month = filterMonth;
      
      const gradesPromise = (async () => {
        const firstPage = await API.get('/admin/grades', { params: { ...params, page: 1 } });
        const firstPayload = firstPage.data;
        const allGrades = Array.isArray(firstPayload?.data)
          ? [...firstPayload.data]
          : (Array.isArray(firstPayload) ? [...firstPayload] : []);
        const lastPage = Number(firstPayload?.last_page) || 1;

        for (let page = 2; page <= lastPage; page += 1) {
          const pageResponse = await API.get('/admin/grades', { params: { ...params, page } });
          const pageData = pageResponse.data?.data;
          if (Array.isArray(pageData)) allGrades.push(...pageData);
        }

        return allGrades;
      })();

      const promises = [gradesPromise];
      
      // If a class is selected, fetch students in that class to ensure everyone is listed
      if (filterClass) {
        promises.push(API.get('/admin/students', { 
          params: { 
            classroom_id: filterClass, 
            academic_year_id: filterYear,
            // No subject, no month -> get all students in this class
          } 
        }));
      }

      const results = await Promise.all(promises);
      
      const gradesData = results[0];
      setGradesList(Array.isArray(gradesData) ? gradesData : []);

      if (filterClass && results[1]) {
        const stdData = results[1].data?.data ?? (Array.isArray(results[1].data) ? results[1].data : []);
        setListStudents(Array.isArray(stdData) ? stdData : []);
      } else {
        setListStudents([]);
      }

    } catch (err) {
      console.error(err);
      setListError(err.response?.data?.message || 'មិនអាចទាញយកបញ្ជីពិន្ទុបានទេ');
    } finally {
      setLoadingGrades(false);
    }
  }, [filterClass, filterSubject, filterYear, filterMonth]);

  const handleResetFilters = () => {
    setFilterClass('');
    setFilterSubject('');
    setFilterMonth('');
    setFilterYear(academicYears.length > 0 ? String(academicYears[0].id) : '');
  };

  useEffect(() => {
    if (activeTab === 'list') fetchGradesList();
  }, [activeTab, fetchGradesList]);

  const handleLockGrades = async (e) => {
    e.preventDefault();
    const confirmed = window.confirm(
      'តើអ្នកប្រាកដជាចង់ចាក់សោពិន្ទុសម្រាប់ខែនេះមែនទេ? នៅពេលចាក់សោរួច នឹងមិនអាចកែប្រែបានទៀតទេ។'
    );
    if (!confirmed) return;
    setLocking(true);
    setLockMessage({ type: '', text: '' });
    try {
      const payload = {
        academic_year_id: parseInt(lockYear, 10),
        month: parseInt(lockMonth, 10),
      };
      if (lockClass) payload.classroom_id = parseInt(lockClass, 10);
      const res = await API.post('/admin/grades/lock', payload);
      setLockMessage({
        type: 'success',
        text: res.data?.message || `ចាក់សោពិន្ទុជោគជ័យ! (${res.data?.locked_records ?? 0} កំណត់ត្រា)`,
      });
      if (
        String(payload.academic_year_id) === selectedYear &&
        String(payload.month) === selectedMonth &&
        (!payload.classroom_id || String(payload.classroom_id) === selectedClass)
      ) {
        const updatedLocked = {};
        classStudents.forEach((st) => { updatedLocked[st.id] = true; });
        setLockedStudents(updatedLocked);
      }
    } catch (err) {
      setLockMessage({
        type: 'error',
        text: err.response?.data?.message || 'មិនអាចចាក់សោពិន្ទុបានទេ',
      });
    } finally {
      setLocking(false);
    }
  };

  // 🌟 រៀបចំទិន្នន័យសម្រាប់តារាងសង្ខេប (Merge Students & Grades)
  const pivotedGradesList = useMemo(() => {
    // If class is not selected, just group the grades returned by API
    if (!filterClass) {
      if (!gradesList || gradesList.length === 0) return [];
      const studentMap = {};
      gradesList.forEach((g) => {
        if (!g.student) return;
        const studentId = g.student.id;
        if (!studentMap[studentId]) {
          studentMap[studentId] = { student: g.student, grades: {}, is_locked: false };
        }
        studentMap[studentId].grades[g.subject_id] = g.score;
        if (g.is_locked) studentMap[studentId].is_locked = true;
      });
      return Object.values(studentMap);
    }

    // If class IS selected, merge all students from the class with the fetched grades
    const studentMap = {};
    
    // 1. Initialize with all students in the class
    listStudents.forEach((st) => {
      studentMap[st.id] = {
        student: st,
        grades: {},
        is_locked: false,
      };
    });

    // 2. Populate grades
    gradesList.forEach((g) => {
      if (!g.student) return;
      const studentId = g.student.id;
      
      // If a student has a grade but wasn't in the initial list (edge case), add them
      if (!studentMap[studentId]) {
        studentMap[studentId] = { student: g.student, grades: {}, is_locked: false };
      }
      
      studentMap[studentId].grades[g.subject_id] = g.score;
      if (g.is_locked) studentMap[studentId].is_locked = true;
    });

    return Object.values(studentMap);
  }, [gradesList, listStudents, filterClass]);

  const handleExportExcel = () => {
    if (pivotedGradesList.length === 0) {
      setListError('មិនមានទិន្នន័យដើម្បីនាំចេញទេ');
      return;
    }

    try {
      const headers = [
        'ល.រ', 'អត្តលេខ', 'ឈ្មោះខ្មែរ', 'ឈ្មោះឡាតាំង', 'ភេទ',
        ...subjects.map((s) => s.name),
        'មធ្យមភាគ', 'និទ្ទេសរួម', 'ស្ថានភាព',
      ];

      const rows = pivotedGradesList.map((row, idx) => {
        const scoreValues = subjects.map((sub) => {
          const score = row.grades[sub.id];
          return score !== undefined && score !== null ? Number(score) : '';
        });

        const overallGrade = getOverallGrade(row);
        const average = overallGrade ? overallGrade.average.toFixed(2) : '';

        return [
          idx + 1,
          row.student.student_code || '',
          row.student.full_name_km || '',
          row.student.full_name_en || '',
          row.student.gender === 'F' ? 'ស្រី' : 'ប្រុស',
          ...scoreValues,
          average,
          overallGrade?.letter || '',
          row.is_locked ? 'ចាក់សោ' : 'អាចកែ',
        ];
      });

      const worksheetData = [headers, ...rows];
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

      worksheet['!cols'] = [
        { wch: 6 }, { wch: 14 }, { wch: 22 }, { wch: 22 }, { wch: 8 },
        ...subjects.map(() => ({ wch: 12 })),
        { wch: 10 }, { wch: 12 }, { wch: 12 },
      ];

      const yearName = academicYears.find((y) => String(y.id) === filterYear)?.name || 'គ្រប់ឆ្នាំ';
      const monthName = filterMonth
        ? MONTHS.find((m) => String(m.id) === filterMonth)?.km || ''
        : 'គ្រប់ខែ';
      const classLabel = classrooms.find((c) => String(c.id) === filterClass)?.name || 'គ្រប់ថ្នាក់';
      const sheetName = `ពិន្ទុ_${classLabel}_${monthName}`.replace(/[\\/*?:[\]]/g, '_').slice(0, 31);

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      const meta = [
        ['ឆ្នាំសិក្សា', yearName],
        ['ថ្នាក់រៀន', classLabel],
        ['ខែ', monthName],
        ['កាលបរិច្ឆេទនាំចេញ', new Date().toLocaleString('km-KH')],
        ['ចំនួនសិស្ស', pivotedGradesList.length],
      ];
      const metaSheet = XLSX.utils.aoa_to_sheet(meta);
      metaSheet['!cols'] = [{ wch: 20 }, { wch: 30 }];
      XLSX.utils.book_append_sheet(workbook, metaSheet, 'ព័ត៌មាន');

      const fileName = `grades_${classLabel}_${monthName}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      setListError('');
    } catch (err) {
      console.error('Export failed', err);
      setListError('បរាជ័យក្នុងការនាំចេញ Excel');
    }
  };

  const selectClassName =
    'w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors';

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          គ្រប់គ្រងពិន្ទុសិស្ស (Grades Management)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          បញ្ចូលពិន្ទុតាមថ្នាក់ មើលបញ្ជីពិន្ទុ និងចាក់សោពិន្ទុប្រចាំខែ
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <button type="button" onClick={() => handleTabChange('batch')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'batch'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}>
          <PenLine className={`w-4 h-4 ${activeTab === 'batch' ? 'text-blue-200' : 'text-blue-500'}`} />
          បញ្ចូលពិន្ទុជាក្រុម
        </button>
        <button type="button" onClick={() => handleTabChange('list')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'list'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}>
          <List className={`w-4 h-4 ${activeTab === 'list' ? 'text-emerald-200' : 'text-emerald-500'}`} />
          បញ្ជីពិន្ទុ
        </button>
        <button type="button" onClick={() => handleTabChange('lock')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'lock'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}>
          <Lock className={`w-4 h-4 ${activeTab === 'lock' ? 'text-rose-200' : 'text-rose-500'}`} />
          ចាក់សោពិន្ទុ
        </button>
      </div>

      {loadingMaster ? (
        <div className="py-20 text-center flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400">កំពុងទាញយកទិន្នន័យចាំបាច់...</p>
        </div>
      ) : masterError ? (
        <div className="p-4 rounded-xl text-sm flex items-start gap-3 border bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span className="font-medium">{masterError}</span>
        </div>
      ) : (
        <>
          {activeTab === 'batch' && (
            <div className="space-y-5">
              {/* Filter card */}
              <div className="bg-white dark:bg-slate-800/90 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                  ជ្រើសរើសព័ត៌មានថ្នាក់ និងមុខវិជ្ជា
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ឆ្នាំសិក្សា</label>
                    <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className={selectClassName}>
                      {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ថ្នាក់រៀន</label>
                    <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className={selectClassName}>
                      {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">មុខវិជ្ជា (សម្រាប់តារាងធំ)</label>
                    <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className={selectClassName}>
                      {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ឆមាស</label>
                    <select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)} className={selectClassName}>
                      {(semesters.filter((semester) => semester.is_active !== false).length > 0
                        ? semesters.filter((semester) => semester.is_active !== false)
                        : [
                            { code: 'semester_1', name_km: 'ឆមាសទី ១', name_en: 'Semester 1' },
                            { code: 'semester_2', name_km: 'ឆមាសទី ២', name_en: 'Semester 2' },
                          ]
                      ).map((semester) => (
                        <option key={semester.code} value={semester.code}>
                          {lang === 'en' ? semester.name_en : semester.name_km}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">ខែ</label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-blue-600 dark:text-blue-400">
                        <input 
                          type="checkbox" 
                          checked={isSemesterMode} 
                          onChange={(e) => setIsSemesterMode(e.target.checked)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        ប្រចាំឆមាស
                      </label>
                    </div>
                    <select 
                      value={selectedMonth} 
                      onChange={(e) => setSelectedMonth(e.target.value)} 
                      disabled={isSemesterMode}
                      className={`${selectClassName} ${isSemesterMode ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800' : ''}`}
                    >
                      {MONTHS.map((m) => <option key={m.id} value={m.id}>ខែ {m.id} - {m.km} ({m.en})</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-5 flex justify-end">
                  <button type="button" onClick={handleLoadStudentsForBatch} disabled={loadingStudents}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                    <Download className="w-4 h-4" />
                    {loadingStudents ? 'កំពុងទាញយក...' : 'ទាញយកបញ្ជីសិស្ស'}
                  </button>
                </div>
              </div>

              {batchMessage.text && (
                <div className={`p-4 rounded-xl text-sm flex items-start gap-3 border ${
                  batchMessage.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : batchMessage.type === 'error'
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                }`}>
                  {batchMessage.type === 'success'
                    ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                  <span className="font-medium">{batchMessage.text}</span>
                </div>
              )}

              {classStudents.length > 0 && (
                <div className="space-y-4">
                  {/* QUICK ENTRY CARD */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 p-4 rounded-2xl border border-blue-200 dark:border-blue-900/60 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white">បញ្ចូលពិន្ទុរហ័ស (Quick Entry)</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">ជ្រើសរើសសិស្ស → បញ្ចូលពិន្ទុគ្រប់មុខវិជ្ជា → ចុចរក្សាទុក</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-12 lg:col-span-4">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                          ជ្រើសរើសឈ្មោះសិស្ស
                        </label>
                        <select
                          value={quickStudentId}
                          onChange={(e) => handleQuickStudentChange(e.target.value)}
                          className={selectClassName}
                        >
                          <option value="">-- ជ្រើសរើសសិស្ស --</option>
                          {classStudents.map((st) => {
                            const isLocked = lockedStudents[st.id];
                            return (
                              <option key={st.id} value={st.id} disabled={isLocked}>
                                {st.student_code} — {getStudentName(st)}
                                {isLocked ? ' 🔒' : ''}
                              </option>
                            );
                          })}
                        </select>

                        {quickStudentId && (
                           <div className="mt-3">
                             <button
                              type="button"
                              onClick={handleQuickSubmit}
                              disabled={savingBatch}
                              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50"
                            >
                              <Save className="w-4 h-4" />
                              {savingBatch ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកពិន្ទុ'}
                            </button>
                           </div>
                        )}
                      </div>

                      <div className="md:col-span-12 lg:col-span-8">
                        {loadingQuickGrades ? (
                          <div className="h-full flex items-center justify-center p-6 text-sm text-slate-500">
                            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2" />
                            កំពុងទាញយកពិន្ទុ...
                          </div>
                        ) : quickStudentId ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto p-1">
                            {subjects.map((sub, idx) => {
                              const existingScore = existingGrades[sub.id];
                              const currentScore = quickScores[sub.id];
                              const displayValue = currentScore !== undefined ? currentScore : (existingScore !== undefined ? existingScore : '');

                              return (
                                <div key={sub.id} className="bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1 truncate" title={sub.name}>
                                    {sub.name}
                                  </label>
                                  <input
                                    id={`quick-score-input-${idx}`}
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    placeholder="0-100"
                                    value={displayValue}
                                    onChange={(e) => setQuickScores(prev => ({ ...prev, [sub.id]: e.target.value }))}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const nextInput = document.getElementById(`quick-score-input-${idx + 1}`);
                                        if (nextInput) nextInput.focus();
                                        else handleQuickSubmit(e);
                                      }
                                    }}
                                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                  />
                                  {existingScore !== undefined && (
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 block">
                                      មានរួច: {existingScore}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center text-sm text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6">
                            សូមជ្រើសរើសសិស្សដើម្បីបញ្ចូលពិន្ទុ
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* BULK SELECTION BAR */}
                  {selectedCount > 0 && (
                    <div className="p-4 rounded-2xl border bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-200">
                          <CheckSquare className="w-5 h-5" />
                          បានជ្រើសរើស <span className="px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100">{selectedCount}</span> នាក់
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="ពិន្ទុ (0-100)"
                            value={bulkScore}
                            onChange={(e) => setBulkScore(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleBulkApply();
                              }
                            }}
                            className="w-32 px-3 py-2 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg text-sm font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleBulkApply}
                            className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-95"
                          >
                            <Zap className="w-4 h-4" />
                            ដាក់ពិន្ទុដូចគ្នា
                          </button>
                          <button
                            type="button"
                            onClick={() => { setSelectedStudents({}); setBulkScore(''); }}
                            className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/40 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 transition-colors"
                            title="ឈប់ជ្រើសរើស"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TABLE */}
                  <form onSubmit={handleSubmitBatch} className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                          <Users className="w-4 h-4 text-slate-500" />
                          {filledStats.total} នាក់
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
                          បញ្ចូល: {filledStats.filled}/{filledStats.total}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold">
                          ជាប់: {filledStats.passed}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-semibold">
                          ធ្លាក់: {filledStats.failed}
                        </span>
                        {filledStats.locked > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1">
                            <Lock className="w-3 h-3" /> ចាក់សោ: {filledStats.locked}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors flex items-center gap-1 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" /> នាំចូល Excel
                          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportExcel} className="hidden" />
                        </label>
                        <button type="button" onClick={handleDownloadTemplate} className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors flex items-center gap-1">
                          <FileDown className="w-3.5 h-3.5" /> Template
                        </button>
                        <button type="button" onClick={handleExportBatchScores} className="text-xs px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold transition-colors flex items-center gap-1">
                          <FileSpreadsheet className="w-3.5 h-3.5" /> នាំចេញ
                        </button>
                        <button type="button" onClick={handleClearAll} className="text-xs px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold transition-colors flex items-center gap-1">
                          <RotateCcw className="w-3.5 h-3.5" /> សម្អាត
                        </button>
                      </div>
                    </div>

                    <div className="px-4 py-2 bg-blue-50/60 dark:bg-blue-950/20 border-b border-blue-100 dark:border-blue-900/40 flex flex-wrap items-center gap-3 text-xs">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="ស្វែងរកសិស្ស (ឈ្មោះ / អត្តលេខ)..."
                          value={studentSearch}
                          onChange={(e) => setStudentSearch(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white"
                        />
                      </div>
                      <span className="flex items-center gap-1 text-blue-700 dark:text-blue-300"><Keyboard className="w-3.5 h-3.5" /> <b>Enter</b> = បន្ទាប់</span>
                      <span className="text-blue-400 dark:text-blue-600">|</span>
                      <span className="flex items-center gap-1 text-blue-700 dark:text-blue-300"><ClipboardPaste className="w-3.5 h-3.5" /> Paste ពី Excel</span>
                      {studentSearch && (
                        <span className="px-2 py-0.5 rounded bg-blue-200 dark:bg-blue-900 text-blue-800 dark:text-blue-100 font-semibold">
                          បង្ហាញ {filteredStudents.length}/{classStudents.length}
                        </span>
                      )}
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/75 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-3 py-3 w-10">
                              <button type="button" onClick={toggleSelectAll} disabled={unlockedStudents.length === 0} className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                                {allSelected ? <CheckSquare className="w-5 h-5 text-blue-600" /> : <Square className="w-5 h-5" />}
                              </button>
                            </th>
                            <th className="px-3 py-3 w-12">ល.រ</th>
                            <th className="px-3 py-3">អត្តលេខ</th>
                            <th className="px-3 py-3">ឈ្មោះខ្មែរ</th>
                            <th className="px-3 py-3">ឈ្មោះឡាតាំង</th>
                            <th className="px-3 py-3">ភេទ</th>
                            <th className="px-3 py-3 w-[180px]">ពិន្ទុ (0-100)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {filteredStudents.length === 0 ? (
                            <tr><td colSpan="7" className="text-center py-8 text-slate-500 dark:text-slate-400">រកមិនឃើញសិស្សដែលត្រូវនឹងការស្វែងរក</td></tr>
                          ) : (
                            filteredStudents.map((st, idx) => {
                              const isRowLocked = Boolean(lockedStudents[st.id]);
                              const isSelected = Boolean(selectedStudents[st.id]);
                              return (
                                <tr key={st.id} ref={(el) => { rowRefs.current[st.id] = el; }} className={`transition-colors ${isSelected ? 'bg-amber-50/70 dark:bg-amber-950/30' : quickStudentId === String(st.id) ? 'bg-blue-50/70 dark:bg-blue-950/30' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'}`}>
                                  <td className="px-3 py-3">
                                    <button type="button" onClick={() => toggleSelectStudent(st.id)} disabled={isRowLocked} className="text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                                      {isSelected ? <CheckSquare className="w-5 h-5 text-amber-600" /> : <Square className="w-5 h-5" />}
                                    </button>
                                  </td>
                                  <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{idx + 1}</td>
                                  <td className="px-3 py-3 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{st.student_code}</td>
                                  <td className="px-3 py-3 font-bold text-slate-800 dark:text-slate-200">{st.full_name_km || '—'}</td>
                                  <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{st.full_name_en || '—'}</td>
                                  <td className="px-3 py-3">
                                    <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${st.gender === 'F' ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300' : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'}`}>
                                      {st.gender === 'F' ? 'ស្រី' : 'ប្រុស'}
                                    </span>
                                  </td>
                                  <td className="px-3 py-3">
                                    {isRowLocked ? (
                                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs font-bold text-rose-700 dark:text-rose-300">
                                        <Lock className="w-3.5 h-3.5" /><span>{scores[st.id] || '—'} (ចាក់សោ)</span>
                                      </div>
                                    ) : (
                                      <input ref={(el) => { scoreInputRefs.current[idx] = el; }} type="number" step="0.01" min="0" max="100" inputMode="decimal" placeholder="0 - 100" value={scores[st.id] ?? ''} onChange={(e) => handleScoreChange(st.id, e.target.value)} onKeyDown={(e) => handleScoreKeyDown(e, idx)} onPaste={(e) => handleScorePaste(e, idx)} onFocus={(e) => e.target.select()} className={`w-full px-3 py-2 border rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${getScoreColorClass(scores[st.id])}`} />
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                      <div className="text-xs text-slate-500 dark:text-slate-400">* តារាងនេះបង្ហាញតែមុខវិជ្ជា <b>{subjects.find(s => String(s.id) === selectedSubject)?.name || '—'}</b> ប៉ុណ្ណោះ</div>
                      <button type="submit" disabled={savingBatch} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                        <Save className="w-4 h-4" />{savingBatch ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកពិន្ទុទាំងអស់'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {activeTab === 'list' && (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-800/90 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ឆ្នាំសិក្សា</label>
                  <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className={selectClassName}>
                    <option value="">-- គ្រប់ឆ្នាំសិក្សា --</option>
                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ថ្នាក់រៀន</label>
                  <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} className={selectClassName}>
                    <option value="">-- គ្រប់ថ្នាក់ --</option>
                    {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">មុខវិជ្ជា</label>
                  <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className={selectClassName}>
                    <option value="">-- គ្រប់មុខវិជ្ជា --</option>
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ខែ</label>
                  <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className={selectClassName}>
                    <option value="">-- គ្រប់ខែ --</option>
                    {MONTHS.map((m) => <option key={m.id} value={m.id}>ខែ {m.id} - {m.km}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={fetchGradesList} disabled={loadingGrades}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-50">
                    <Search className="w-4 h-4" /> ស្វែងរក
                  </button>
                  <button type="button" onClick={handleResetFilters} title="កំណត់ឡើងវិញ"
                    className="flex items-center justify-center px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-semibold transition-all">
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {listError && (
                <div className="p-4 rounded-xl text-sm flex items-start gap-3 border bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className="font-medium">{listError}</span>
                </div>
              )}

              {/* PIVOT TABLE */}
              <div className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-3">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    សរុបសិស្ស: <span className="text-blue-600 dark:text-blue-400">{pivotedGradesList.length}</span> នាក់
                    {subjects.length > 0 && (
                      <span className="ml-3 text-slate-400">
                        | មុខវិជ្ជា: {subjects.length}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    disabled={pivotedGradesList.length === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    នាំចេញ Excel
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50/75 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-3 sticky left-0 bg-slate-50 dark:bg-slate-900 z-10 w-12 text-center">ល.រ</th>
                        <th className="px-4 py-3 sticky left-12 bg-slate-50 dark:bg-slate-900 z-10 min-w-[120px]">អត្តលេខ</th>
                        <th className="px-4 py-3 sticky left-[168px] bg-slate-50 dark:bg-slate-900 z-10 min-w-[180px] border-r border-slate-200 dark:border-slate-700">សិស្ស</th>

                        {/* បង្ហាញ Column សម្រាប់មុខវិជ្ជានីមួយៗ */}
                        {subjects.map((sub) => (
                          <th key={sub.id} className="px-4 py-3 text-center min-w-[100px] border-r border-slate-200 dark:border-slate-700 last:border-r-0">
                            {sub.name}
                          </th>
                        ))}

                        <th className="px-4 py-3 text-center min-w-[120px]">និទ្ទេសរួម</th>

                        <th className="px-4 py-3 text-center min-w-[100px]">ស្ថានភាព</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {loadingGrades ? (
                        <tr><td colSpan={subjects.length + 5} className="text-center py-10 text-slate-500 dark:text-slate-400">កំពុងទាញយកទិន្នន័យ...</td></tr>
                      ) : pivotedGradesList.length === 0 ? (
                        <tr><td colSpan={subjects.length + 5} className="text-center py-10 text-slate-500 dark:text-slate-400">មិនទាន់មានទិន្នន័យពិន្ទុទេ</td></tr>
                      ) : (
                        pivotedGradesList.map((row, idx) => {
                          const overallGrade = getOverallGrade(row);
                          return (
                          <tr key={row.student.id ?? idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                            <td className="px-4 py-3 text-center text-slate-500 dark:text-slate-400 sticky left-0 bg-white dark:bg-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40 transition-colors z-10">{idx + 1}</td>
                            <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400 sticky left-12 bg-white dark:bg-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40 transition-colors z-10">{row.student.student_code}</td>
                            <td className="px-4 py-3 font-bold text-slate-800 dark:text-white sticky left-[168px] bg-white dark:bg-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40 transition-colors z-10 border-r border-slate-200 dark:border-slate-700">
                              {getStudentName(row.student)}
                            </td>

                            {/* បង្ហាញពិន្ទុតាមមុខវិជ្ជា */}
                            {subjects.map((sub) => {
                              const score = row.grades[sub.id];
                              const hasScore = score !== undefined && score !== null;
                              const numScore = Number(score);
                              const isPassing = hasScore && numScore >= 50;
                              const gradeInfo = hasScore ? getGradeInfo(numScore) : null;

                              return (
                                <td key={sub.id} className="px-4 py-3 text-center border-r border-slate-100 dark:border-slate-800 last:border-r-0">
                                  {hasScore ? (
                                    <div className="inline-flex items-center justify-center gap-1.5">
                                      <span className={`font-bold ${isPassing ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                        {score}
                                      </span>
                                      <span
                                        title={gradeInfo.label}
                                        className={`inline-flex min-w-5 h-5 items-center justify-center rounded px-1 text-[10px] font-extrabold ${gradeInfo.style}`}
                                      >
                                        {gradeInfo.letter}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-slate-300 dark:text-slate-600">-</span>
                                  )}
                                </td>
                              );
                            })}

                            <td className="px-4 py-3 text-center">
                              {overallGrade ? (
                                <div className="inline-flex items-center justify-center gap-2">
                                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    {overallGrade.average.toFixed(1)}
                                  </span>
                                  <span
                                    title={overallGrade.label}
                                    className={`inline-flex min-w-6 h-6 items-center justify-center rounded-md px-1.5 text-xs font-extrabold ${overallGrade.style}`}
                                  >
                                    {overallGrade.letter}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-slate-300 dark:text-slate-600">-</span>
                              )}
                            </td>

                            <td className="px-4 py-3 text-center">
                              {row.is_locked ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                  <Lock className="w-3 h-3" /> ចាក់សោ
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  <Unlock className="w-3 h-3" /> អាចកែ
                                </span>
                              )}
                            </td>
                          </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'lock' && (
            <div className="max-w-2xl">
              <div className="bg-white dark:bg-slate-800/90 p-6 rounded-2xl border border-rose-200 dark:border-rose-900/50 shadow-sm">
                <div className="flex items-start gap-4 mb-6 pb-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">ចាក់សោពិន្ទុប្រចាំខែ</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      នៅពេលចាក់សោរួច គ្រូបង្រៀនមិនអាចកែប្រែពិន្ទុសម្រាប់កាលបរិច្ឆេទនេះបានឡើយ។
                    </p>
                  </div>
                </div>

                {lockMessage.text && (
                  <div className={`p-4 rounded-xl text-sm flex items-start gap-3 border mb-5 ${
                    lockMessage.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  }`}>
                    {lockMessage.type === 'success'
                      ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                      : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                    <span className="font-medium">{lockMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleLockGrades} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ឆ្នាំសិក្សា *</label>
                      <select value={lockYear} onChange={(e) => setLockYear(e.target.value)} required className={selectClassName}>
                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ខែដែលត្រូវចាក់សោ *</label>
                      <select value={lockMonth} onChange={(e) => setLockMonth(e.target.value)} required className={selectClassName}>
                        {MONTHS.map((m) => <option key={m.id} value={m.id}>ខែ {m.id} - {m.km} ({m.en})</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">ថ្នាក់រៀនជាក់លាក់ (ស្រេចចិត្ត)</label>
                    <select value={lockClass} onChange={(e) => setLockClass(e.target.value)} className={selectClassName}>
                      <option value="">-- ចាក់សោគ្រប់ថ្នាក់ក្នុងខែនេះ --</option>
                      {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button type="submit" disabled={locking}
                      className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                      <Lock className="w-4 h-4" />
                      {locking ? 'កំពុងចាក់សោ...' : 'បញ្ជាក់ការចាក់សោពិន្ទុ'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Grades;
