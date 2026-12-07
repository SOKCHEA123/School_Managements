import React, { useState, useEffect, useMemo } from 'react';
import { Award, Plus, Trash2, FileText, Search, User, Calendar, Eye, CheckCircle2 } from 'lucide-react';
import { academicService, studentService, studentServicesService, teacherService } from '../../../../services';

// 👇 ហៅ Component ទាំងពីរដែលយើងបានបំបែក
import CreateCertificateModal from '../modals/CreateCertificateModal'; 
import CertificatePrintModal from './CertificatePrintModal'; 

// កំណត់ទម្រង់ទិន្នន័យដើមសម្រាប់លិខិតថ្មី
const initialCertState = {
  student_id: '',
  student_name: '',
  classroom: '',
  certificate_type: 'enrollment',
  issue_date: new Date().toISOString().split('T')[0],
  gender: 'ប្រុស',
  student_photo: '',       // 👈 បន្ថែមសម្រាប់រូបថតសិស្ស
  teacher_name: '',        // 👈 បន្ថែមសម្រាប់ឈ្មោះគ្រូ
  homeroom_teacher_name: '',
  teacher_signature: '',   // 👈 បន្ថែមសម្រាប់ហត្ថលេខាគ្រូ
};

const certificateTypeLabels = {
  enrollment: 'លិខិតបញ្ជាក់ការសិក្សា',
  recommendation: 'លិខិតសរសើរសិស្សពូកែ',
  other: 'លិខិតបញ្ជាក់អត្តសញ្ញាណ',
};

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const getStudentName = (student) =>
  student?.full_name_km || student?.name || student?.full_name_en || '';

const getGenderLabel = (value) => {
  const gender = String(value || '').toLowerCase();
  if (gender === 'f' || gender === 'female' || gender === 'ស្រី') return 'ស្រី';
  if (gender === 'm' || gender === 'male' || gender === 'ប្រុស') return 'ប្រុស';
  return value || 'ប្រុស';
};

const getTeacherName = (classroom) => {
  const teacher = classroom?.homeroomTeacher || classroom?.homeroom_teacher;
  return teacher?.full_name_km || teacher?.name || teacher?.full_name_en || '';
};

/**
 * Option 5: លិខិតបញ្ជាក់ការសិក្សា (Student Certificates)
 * វិទ្យាល័យ ហ៊ុន សែន ស្នួល
 */
const StudentCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [printingCert, setPrintingCert] = useState(null);

  const [newCert, setNewCert] = useState(initialCertState);
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState('');

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const res = await studentServicesService.getCertificates();
      const list = res?.data?.data || res?.data || res?.certificates || [];
      
      const normalized = list.map((item) => ({
        ...item,
        classroom: item.classroom || item.class || '',
        certificate_type: item.certificate_type || item.type || 'លិខិតបញ្ជាក់ការសិក្សា',
        issue_date: item.issue_date || item.date || '',
      }));
      setCertificates(normalized);
    } catch (err) {
      console.warn('Failed to load certificates', err);
      showMsg('❌ មិនអាចទាញយកទិន្នន័យលិខិតបានទេ');
      setCertificates([]); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadCertificateOptions = async () => {
      setStudentsLoading(true);
      const errors = [];
      const [studentsResponse, classroomsResponse, teachersResponse] = await Promise.all([
        studentService.getStudents().catch((error) => {
          errors.push(error);
          return null;
        }),
        academicService.getClassrooms().catch((error) => {
          errors.push(error);
          return null;
        }),
        teacherService.getTeachers().catch((error) => {
          errors.push(error);
          return null;
        }),
      ]);

      if (!isMounted) return;
      setStudents(getList(studentsResponse));
      setClassrooms(getList(classroomsResponse));
      setTeachers(getList(teachersResponse));
      setStudentsError(
        errors.length
          ? 'មិនអាចទាញយកបញ្ជីសិស្ស ថ្នាក់ ឬគ្រូបានទេ។'
          : ''
      );
      if (errors.length) {
        console.warn('Failed to load certificate student options', errors);
      }
      setStudentsLoading(false);
    };

    loadCertificateOptions();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateCert = async (e) => {
    e.preventDefault();
    try {
      await studentServicesService.createCertificate({
        student_id: Number(newCert.student_id),
        certificate_type: newCert.certificate_type,
        issue_date: newCert.issue_date,
      });
      showMsg('✅ បានចេញលិខិតបញ្ជាក់ដោយជោគជ័យ!');
      setIsModalOpen(false);
      setNewCert(initialCertState); // កំណត់ឡើងវិញទៅទម្រង់ដើម
      loadCertificates();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការចេញលិខិត');
    }
  };

  const handleStudentChange = (event) => {
    const studentId = event.target.value;
    const student = students.find((item) => String(item.id) === String(studentId));
    const classroomId = student?.classroom_id || student?.classroom?.id;
    const classroom =
      classrooms.find((item) => String(item.id) === String(classroomId)) || student?.classroom;
    setNewCert((current) => ({
      ...current,
      student_id: studentId,
      student_name: getStudentName(student),
      classroom: classroom?.name || '',
      homeroom_teacher_name: getTeacherName(classroom),
      gender: getGenderLabel(student?.gender),
      student_photo: student?.photo || '',
    }));
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm('តើអ្នកពិតជាចង់លុបកំណត់ត្រាលិខិតនេះមែនទេ?')) return;
    try {
      if (studentServicesService.deleteCertificate) {
        await studentServicesService.deleteCertificate(id);
      }
      showMsg('✅ បានលុបកំណត់ត្រាលិខិត');
      loadCertificates();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការលុប');
    }
  };

  const handleOpenPrint = (cert) => {
    const certificateStudentName = String(
      cert.student_name || getStudentName(cert.student) || ''
    ).trim();
    const linkedStudent = students.find(
      (item) =>
        cert.student_id &&
        String(item.id) === String(cert.student_id)
    );
    const student =
      linkedStudent ||
      (certificateStudentName
        ? students.find((item) => getStudentName(item).trim() === certificateStudentName)
        : null) ||
      cert.student;
    const studentId = cert.student_id || cert.student?.id || student?.id || '';
    const classroomId = student?.classroom_id || student?.classroom?.id;
    const classroom =
      classrooms.find((item) => String(item.id) === String(classroomId)) || student?.classroom;

    setPrintingCert({
      student_id: studentId || '',
      student_name: cert.student_name || getStudentName(student),
      classroom: cert.classroom || cert.class || classroom?.name || '',
      certificate_type:
        certificateTypeLabels[cert.certificate_type] ||
        cert.certificate_type ||
        'លិខិតបញ្ជាក់ការសិក្សា',
      issue_date: cert.issue_date || cert.date || '',
      gender: getGenderLabel(cert.gender || student?.gender),
      code: cert.code || cert.certificate_number || `CERT-${cert.id}`,
      student_photo: cert.student_photo || student?.photo || '',
      teacher_name: cert.teacher_name || '',
      homeroom_teacher_name: cert.homeroom_teacher_name || getTeacherName(classroom),
      teacher_signature: cert.teacher_signature || '',
    });
  };

  const handleOpenTemplate = (type) => {
    // បង្ហាញទម្រង់ទទេសម្រាប់គំរូ
    setPrintingCert({
      student_name: '..............................',
      classroom: '.........',
      certificate_type: type,
      issue_date: new Date().toISOString().split('T')[0],
      gender: 'ប្រុស',
      code: 'CERT-XXXX-XXX',
      student_photo: '',
      teacher_name: '..............................',
      teacher_signature: '',
    });
  };

  const executePrint = () => {
    window.print();
  };

  const certificateStudents = useMemo(() => {
    const uniqueStudents = new Map();

    certificates.forEach((certificate) => {
      const certificateStudentId = certificate.student_id || certificate.student?.id;
      const certificateStudentName = String(
        certificate.student_name || getStudentName(certificate.student) || ''
      ).trim();
      const studentFromRoster =
        students.find(
          (student) =>
            certificateStudentId &&
            String(student.id) === String(certificateStudentId)
        ) ||
        (certificateStudentName
          ? students.find(
              (student) => getStudentName(student).trim() === certificateStudentName
            )
          : null);
      const studentId = certificateStudentId || studentFromRoster?.id;
      const studentName =
        getStudentName(studentFromRoster) ||
        getStudentName(certificate.student) ||
        certificateStudentName;

      if (!studentId || !studentName || uniqueStudents.has(String(studentId))) return;

      uniqueStudents.set(String(studentId), {
        ...certificate.student,
        ...studentFromRoster,
        id: studentId,
        full_name_km: studentName,
      });
    });

    return Array.from(uniqueStudents.values()).sort((a, b) =>
      getStudentName(a).localeCompare(getStudentName(b))
    );
  }, [certificates, students]);

  // Filter ទិន្នន័យសម្រាប់ស្វែងរក
  const displayList = useMemo(() => {
    return certificates.filter((c) => {
      const certificateStudentId = c.student_id || c.student?.id;
      const linkedStudent = students.find(
        (item) => certificateStudentId && String(item.id) === String(certificateStudentId)
      );
      const student =
        linkedStudent ||
        students.find(
          (item) =>
            getStudentName(item) === (c.student_name || getStudentName(c.student))
        ) ||
        c.student;
      const name = (c.student_name || getStudentName(student)).toLowerCase();
      const type = (
        certificateTypeLabels[c.certificate_type] ||
        c.certificate_type ||
        c.type ||
        ''
      ).toLowerCase();
      const classroom =
        classrooms.find(
          (item) =>
            String(item.id) === String(student?.classroom_id || student?.classroom?.id)
        ) || student?.classroom;
      const cls = (c.classroom || c.class || classroom?.name || '').toLowerCase();
      const q = searchTerm.toLowerCase();
      return name.includes(q) || type.includes(q) || cls.includes(q);
    });
  }, [certificates, classrooms, searchTerm, students]);

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      
      {/* ===== 1. HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-500 dark:text-violet-400 shadow-sm border border-violet-100 dark:border-violet-500/20">
              <Award className="w-5 h-5 drop-shadow-[0_0_6px_rgba(139,92,246,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              លិខិតបញ្ជាក់ការសិក្សា (Certificates)
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            ចេញលិខិតបញ្ជាក់ការសិក្សា និងលិខិតសរសើរ
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>ចេញលិខិតបញ្ជាក់ថ្មី</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in no-print ${
            message.includes('✅')
              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
          }`}
        >
          {message}
        </div>
      )}

      {/* ===== 2. TEMPLATES CARDS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        {/* Template 1: បញ្ឈរ */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">លិខិតបញ្ជាក់ការសិក្សា</h3>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              បញ្ជាក់ថាសិស្សពិតជាកំពុងសិក្សានៅវិទ្យាល័យ ហ៊ុន សែន ស្នួល (A4 បញ្ឈរ)។
            </p>
          </div>
          <button
            onClick={() => handleOpenTemplate('លិខិតបញ្ជាក់ការសិក្សា')}
            className="mt-5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>មើលគំរូ A4 បញ្ឈរ</span>
          </button>
        </div>

        {/* Template 2: ដេក */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-amber-200 dark:border-amber-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">A4 ដេក</div>
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400">
                <Award className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">លិខិតសរសើរសិស្សពូកែ</h3>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              ចេញជូនសិស្សដែលមានចំណាត់ថ្នាក់ល្អ (ទម្រង់ប័ណ្ណសរសេរ A4 ដេក)។
            </p>
          </div>
          <button
            onClick={() => handleOpenTemplate('លិខិតសរសើរសិស្សពូកែ')}
            className="mt-5 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>មើលគំរូ A4 ដេក</span>
          </button>
        </div>

        {/* Template 3: បញ្ឈរ */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">លិខិតបញ្ជាក់អត្តសញ្ញាណ</h3>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              បញ្ជាក់ព័ត៌មានអត្តសញ្ញាណសម្រាប់ឯកសារផ្លូវការ (A4 បញ្ឈរ)។
            </p>
          </div>
          <button
            onClick={() => handleOpenTemplate('លិខិតបញ្ជាក់អត្តសញ្ញាណ')}
            className="mt-5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>មើលគំរូ A4 បញ្ឈរ</span>
          </button>
        </div>
      </div>

      {/* ===== 3. CERTIFICATE HISTORY TABLE ===== */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden no-print">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-[15px] font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            <span>ប្រវត្តិលិខិតដែលបានចេញ</span>
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="ស្វែងរកតាមឈ្មោះ, ថ្នាក់, ប្រភេទ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
            <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
                <th className="px-5 py-4 text-center">ថ្នាក់</th>
                <th className="px-5 py-4 text-left">ប្រភេទលិខិត</th>
                <th className="px-5 py-4 text-center">កាលបរិច្ឆេទចេញ</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">កំពុងទាញយកទិន្នន័យ...</p>
                    </div>
                  </td>
                </tr>
              ) : displayList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-1" />
                      <span className="text-sm font-medium">មិនមានទិន្នន័យលិខិតត្រូវនឹងការស្វែងរកទេ</span>
                    </div>
                  </td>
                </tr>
              ) : (
                displayList.map((c, idx) => {
                  const student =
                    students.find((item) => String(item.id) === String(c.student_id || c.student?.id)) ||
                    c.student;
                  const classroom =
                    classrooms.find(
                      (item) =>
                        String(item.id) === String(student?.classroom_id || student?.classroom?.id)
                    ) || student?.classroom;
                  const studentName = c.student_name || getStudentName(student) || 'គ្មានឈ្មោះ';
                  const classroomName =
                    c.classroom || c.class || classroom?.name || 'គ្មានថ្នាក់';
                  const certType =
                    certificateTypeLabels[c.certificate_type] ||
                    c.certificate_type ||
                    c.type ||
                    'លិខិតបញ្ជាក់ការសិក្សា';
                  const issueDate = c.issue_date || c.date || 'គ្មានកាលបរិច្ឆេទ';

                  return (
                    <tr key={c.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                      <td className="px-5 py-3 text-left">
                        <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-500 shrink-0" />
                          <span>{studentName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                          {classroomName}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-left">
                        <span className="text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-100 dark:border-blue-500/20 text-xs">
                          {certType}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{issueDate}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenPrint(c)}
                            className="p-1.5 rounded-lg text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                            title="មើលទម្រង់ និងបោះពុម្ព"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCert(c.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                            title="លុប"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== 4. MODALS ===== */}
      <CertificatePrintModal 
        printingCert={printingCert} 
        setPrintingCert={setPrintingCert} 
        executePrint={executePrint} 
        students={certificateStudents}
        classrooms={classrooms}
        teachers={teachers}
        studentsLoading={studentsLoading || loading}
      />

      <CreateCertificateModal 
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        newCert={newCert}
        setNewCert={setNewCert}
        students={students}
        studentsLoading={studentsLoading}
        studentsError={studentsError}
        onStudentChange={handleStudentChange}
        handleCreateCert={handleCreateCert}
      />

    </div>
  );
};

export default StudentCertificates;