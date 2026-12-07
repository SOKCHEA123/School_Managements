import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { studentServicesService } from '../../../../services';
import ConfirmDeleteModal from '../components/ui/ConfirmDeleteModal';

const DeleteDiscipline = ({ discipline, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await studentServicesService.deleteDiscipline(discipline.id);
      
      onSuccess('បានលុបកំណត់ត្រាវិន័យដោយជោគជ័យ!');
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'បរាជ័យក្នុងការលុបកំណត់ត្រាវិន័យ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfirmDeleteModal
      onClose={onClose}
      onConfirm={handleDelete}
      loading={loading}
      title="បញ្ជាក់ការលុបកំណត់ត្រាវិន័យ"
    >
      តើអ្នកពិតជាចង់លុបកំណត់ត្រាកំហុសរបស់សិស្ស{' '}
      <strong className="text-slate-900 dark:text-white font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
        "{discipline.student_name}"
      </strong>{' '}
      <span className="block mt-1 text-[13px] text-slate-500">
        (បទល្មើស៖ {discipline.infraction})
      </span>{' '}
      មែនទេ? <br className="hidden sm:block" />
      <span className="text-rose-500 dark:text-rose-400 font-medium mt-2 inline-block">
        <AlertTriangle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
        សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានឡើយ។
      </span>
    </ConfirmDeleteModal>
  );
};

export default DeleteDiscipline;