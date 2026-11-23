import React, { useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import API from '../../services/api';

const DeleteStudent = ({ student, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await API.delete(`/admin/students/${student.id}`);
      // 🔥 កែអត្ថបទដែលខូច ទៅជាភាសាខ្មែរត្រឹមត្រូវ
      onSuccess('បានលុបទិន្នន័យសិស្សដោយជោគជ័យ!');
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'បរាជ័យក្នុងការលុបទិន្នន័យ');
    } finally {
      setLoading(false);
    }
  };

  return (
    // 🔥 បន្ថែម font-khmer នៅទីនេះ
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center transition-all">
        
        {/* 🔥 ពណ៌ Icon ក្រហមស្អាតៗ */}
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto mb-5 border border-rose-100 dark:border-rose-500/20 shadow-sm">
          <Trash2 className="w-8 h-8 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" strokeWidth={1.8} />
        </div>
        
        {/* 🔥 កែអត្ថបទចំណងជើង និងបង្កើនទំហំអក្សរ */}
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
          បញ្ជាក់ការលុបទិន្នន័យសិស្ស
        </h2>
        
        {/* 🔥 កែអត្ថបទពិពណ៌នា */}
        <p className="text-[14px] sm:text-[15px] text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
          តើអ្នកពិតជាចង់លុបទិន្នន័យសិស្ស <strong className="text-slate-900 dark:text-white font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">"{student.full_name_km}"</strong> (អត្តលេខ: {student.student_code}) មែនទេ? <br className="hidden sm:block" />
          <span className="text-rose-500 dark:text-rose-400 font-medium mt-1 inline-block">
            <AlertTriangle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
            សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានឡើយ។
          </span>
        </p>

        <div className="flex justify-center gap-3">
          {/* ប៊ូតុងបោះបង់ */}
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            បោះបង់
          </button>
          
          {/* ប៊ូតុងយល់ព្រមលុប */}
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            {loading ? 'កំពុងលុប...' : 'យល់ព្រមលុប'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteStudent;