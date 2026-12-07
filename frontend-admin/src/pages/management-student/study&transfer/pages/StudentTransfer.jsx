import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { studentServicesService } from '../../../../services';
import { normalizeTransferRow } from '../utils/normalizeTransfer';
import { exportTransfersToExcel, exportTransfersToPdf } from '../utils/exportTransfer';
import TransferHeader from '../components/ui/TransferHeader';
import TransferStatsCards from '../components/ui/TransferStatsCards';
import TransferFilters from '../components/ui/TransferFilters';
import TransferTable from '../components/tables/TransferTable';
import CreateTransferModal from '../modals/CreateTransferModal';
import DeleteTransferStudent from '../shared/DeleteTransferStudent';

const StudentTransfer = () => {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingTransfer, setDeletingTransfer] = useState(null);

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadTransfers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentServicesService.getTransfers();
      const rawList = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.transfers)
        ? res.transfers
        : Array.isArray(res)
        ? res
        : [];

      setTransfers(rawList.map((item, index) => normalizeTransferRow(item, index)));
    } catch (err) {
      console.warn('Failed to load transfers', err);
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransfers();
  }, [loadTransfers]);

  const handleCreateTransfer = async (payload) => {
    try {
      await studentServicesService.createTransfer(payload);
      showMsg('✅ បានចុះឈ្មោះផ្ទេរការសិក្សាដោយជោគជ័យ!');
      setIsModalOpen(false);
      loadTransfers();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការចុះឈ្មោះផ្ទេរ');
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setStatusFilter('all');
    setGenderFilter('all');
  };

  const stats = useMemo(() => {
    const totalCount = transfers.length;
    const pendingCount = transfers.filter((r) => r.status === 'pending').length;
    const approvedCount = transfers.filter(
      (r) => r.status === 'approved' || r.status === 'completed'
    ).length;
    const femaleCount = transfers.filter(
      (r) => r.gender === 'female' || r.gender === 'F' || r.sex === 'ស្រី'
    ).length;

    return { totalCount, pendingCount, approvedCount, femaleCount };
  }, [transfers]);

  const displayList = useMemo(() => {
    return transfers.filter((row) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (row.student_name || '').toLowerCase().includes(q) ||
        (row.code || '').toLowerCase().includes(q) ||
        (row.school || '').toLowerCase().includes(q) ||
        (row.classroom || '').toLowerCase().includes(q);

      const matchesType = typeFilter === 'all' || row.type === typeFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        row.status === statusFilter ||
        (statusFilter === 'approved' && row.status === 'completed');

      const rowGender = (row.gender || row.sex || '').toString().toLowerCase();
      const matchesGender =
        genderFilter === 'all' ||
        (genderFilter === 'female' &&
          (rowGender === 'female' || rowGender === 'f' || rowGender === 'ស្រី')) ||
        (genderFilter === 'male' &&
          (rowGender === 'male' || rowGender === 'm' || rowGender === 'ប្រុស'));

      return matchesSearch && matchesType && matchesStatus && matchesGender;
    });
  }, [transfers, searchTerm, typeFilter, statusFilter, genderFilter]);

  const handleExportExcel = useCallback(() => {
    exportTransfersToExcel(displayList);
    showMsg('✅ បាននាំចេញឯកសារ Excel (CSV) ដោយជោគជ័យ!');
  }, [displayList]);

  const handleExportPdf = useCallback(() => {
    exportTransfersToPdf(displayList);
  }, [displayList]);

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <TransferHeader
        onOpenCreateModal={() => setIsModalOpen(true)}
        onExportExcel={handleExportExcel}
        onExportPdf={handleExportPdf}
        disabled={loading || displayList.length === 0}
      />

      {message && (
        <div
          className={`p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in ${
            message.includes('✅')
              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
          }`}
        >
          {message}
        </div>
      )}

      <TransferStatsCards
        totalCount={stats.totalCount}
        pendingCount={stats.pendingCount}
        approvedCount={stats.approvedCount}
        femaleCount={stats.femaleCount}
        statusFilter={statusFilter}
        genderFilter={genderFilter}
        onSelectStatus={setStatusFilter}
        onSelectGender={setGenderFilter}
        onResetAll={handleResetFilters}
      />

      <TransferFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        genderFilter={genderFilter}
        onGenderFilterChange={setGenderFilter}
        onReset={handleResetFilters}
      />

      <TransferTable
        loading={loading}
        rows={displayList}
        onDeleteClick={(row) => setDeletingTransfer(row)}
      />

      <CreateTransferModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTransfer}
      />

      {deletingTransfer && (
        <DeleteTransferStudent
          transfer={deletingTransfer}
          onClose={() => setDeletingTransfer(null)}
          onSuccess={(msg) => {
            showMsg(msg);
            loadTransfers();
          }}
        />
      )}
    </div>
  );
};

export default StudentTransfer;