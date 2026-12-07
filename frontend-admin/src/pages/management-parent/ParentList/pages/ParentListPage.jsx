import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
// សូមប្រាកដថា path ទៅកាន់ services គឺត្រឹមត្រូវតាម project របស់អ្នក
import { parentService } from '../../../../services';
import ParentSearchBar from '../components/ui/ParentSearchBar';
import ParentTable from '../components/table/ParentTable';
import CreateParentModal from '../modals/CreateParentModal';
import DeleteParentModal from '../modals/DeleteParentModal';

const ParentListPage = () => {
  const [parents, setParents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingParent, setEditingParent] = useState(null);

  // Delete Modal state
  const [parentToDelete, setParentToDelete] = useState(null);

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  const fetchParents = async () => {
    setLoading(true);
    try {
      const res = await parentService.getParents();
      const list = res?.data || (Array.isArray(res) ? res : []);
      setParents(list);
    } catch {
      setParents([]);
      showMsg('❌ បរាជ័យក្នុងការទាញយកទិន្នន័យ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParents();
  }, []);

  const handleOpenCreate = () => {
    setEditingParent(null);
    setIsModalOpen(true);
  };

  const handleEdit = (p) => {
    setEditingParent(p);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingParent(null);
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editingParent) {
        await parentService.updateParent(editingParent.id, formData);
        showMsg('✅ បានកែប្រែព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ!');
      } else {
        await parentService.createParent(formData);
        showMsg('✅ បានបន្ថែមអាណាព្យាបាលដោយជោគជ័យ!');
      }
      handleCloseModal();
      fetchParents();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការរក្សាទុក');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestDelete = (parent) => {
    setParentToDelete(parent);
  };

  const handleConfirmDelete = async (id) => {
    setDeleting(true);
    try {
      await parentService.deleteParent(id);
      showMsg('✅ បានលុបព័ត៌មានអាណាព្យាបាលរួចរាល់');
      setParentToDelete(null);
      fetchParents();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការលុប');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = parents.filter(
    (p) =>
      p.name_km?.includes(searchTerm) ||
      p.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone?.includes(searchTerm) ||
      p.student_name?.includes(searchTerm)
  );

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            គ្រប់គ្រងអាណាព្យាបាល (Parents Management)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            ព័ត៌មានទំនាក់ទំនងមាតាបិតា និងអាណាព្យាបាលសិស្ស
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>បន្ថែមអាណាព្យាបាល</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold ${
            message.includes('✅')
              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
          }`}
        >
          {message}
        </div>
      )}

      <ParentSearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <ParentTable
        parents={filtered}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleRequestDelete}
      />

      <CreateParentModal
        isOpen={isModalOpen}
        editingParent={editingParent}
        submitting={submitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />

      <DeleteParentModal
        isOpen={Boolean(parentToDelete)}
        parent={parentToDelete}
        deleting={deleting}
        onClose={() => setParentToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ParentListPage;