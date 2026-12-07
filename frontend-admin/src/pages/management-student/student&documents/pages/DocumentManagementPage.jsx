import React, { useEffect, useState } from 'react';
import {
  fetchStudentsList,
  fetchTeachersList,
  fetchDocumentRecord,
  logDocumentPrint,
} from '../../../../services/document';
import { printOrExportPdf } from '../../../../services/pdf';
import CertificatePrintModal from '../../study&certificates/shared/CertificatePrintModal';

export default function DocumentManagementPage() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // ទាញបញ្ជីសិស្ស និងគ្រូ ពេលបើកទំព័រ
  useEffect(() => {
    const loadInitialLists = async () => {
      try {
        const [studentRows, teacherRows] = await Promise.all([
          fetchStudentsList({ per_page: 200 }),
          fetchTeachersList({ per_page: 200 }),
        ]);
        setStudents(Array.isArray(studentRows) ? studentRows : []);
        setTeachers(Array.isArray(teacherRows) ? teacherRows : []);
      } catch (err) {
        console.error('Failed to load students/teachers:', err);
      }
    };

    loadInitialLists();
  }, []);

  // ពេលចុចលើ Option Card ណាមួយក្នុងចំណោម ៧
  const handleSelectOption = async (option) => {
    setSelectedDoc(option);
    setErrorMsg('');
    setLoading(true);

    try {
      const data = await fetchDocumentRecord({
        document_type: option.type,
        category: option.category,
      });
      setPreviewData({ ...option, ...data });
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'មិនអាចទាញទិន្នន័យឯកសារពី API បានទេ');
      setPreviewData(option); // fallback បង្ហាញទិន្នន័យមូលដ្ឋានសិន
    } finally {
      setLoading(false);
    }
  };

  // ពេលបញ្ជាបោះពុម្ព / Export PDF ពី Modal
  const handleConfirmPrint = async (printPayload) => {
    try {
      await logDocumentPrint({
        document_type: printPayload.certificate_type || selectedDoc?.type,
        student_id: printPayload.student_id || null,
        teacher_id: printPayload.teacher_id || null,
        layout: printPayload.layout || 'portrait',
        paper_tone: printPayload.paper_tone || 'white',
        printed_at: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Failed to save print log:', err);
    }

    printOrExportPdf(printPayload);
  };

  return (
    <div className="p-6 space-y-4">
      {loading && <div className="text-sm text-blue-600">កំពុងទាញទិន្នន័យឯកសារ...</div>}
      {errorMsg && <div className="text-sm text-red-600">{errorMsg}</div>}

      {/* ដាក់ Option Cards ទាំង ៧ នៅទីនេះ ដោយហៅ handleSelectOption(option) */}

      {selectedDoc && (
        <CertificatePrintModal
          isOpen={Boolean(selectedDoc)}
          onClose={() => {
            setSelectedDoc(null);
            setPreviewData(null);
          }}
          documentData={previewData || selectedDoc}
          students={students}
          teachers={teachers}
          onPrint={handleConfirmPrint}
        />
      )}
    </div>
  );
}