import React from 'react';
import { X } from 'lucide-react';
import CreateParentForm from '../CreateParentForm';

const CreateParentModal = ({ isOpen, editingParent, submitting = false, onClose, onSubmit }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-khmer">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {editingParent ? 'កែប្រែព័ត៌មានអាណាព្យាបាល' : 'បន្ថែមអាណាព្យាបាលថ្មី'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <CreateParentForm
          initialData={editingParent}
          isEditing={Boolean(editingParent)}
          submitting={submitting}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};

export default CreateParentModal;