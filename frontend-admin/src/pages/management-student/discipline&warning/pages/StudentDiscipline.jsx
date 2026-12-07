import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FileDown, FileSpreadsheet, Plus, ShieldAlert } from "lucide-react";
import {
  academicService,
  studentService,
  studentServicesService,
} from "../../../../services";
import {
  exportRowsToExcel,
  formatDateValue,
  printKhmerDocument,
} from "../../management&student/utils/khmerDocExport";
import CreateDisciplineModal from "../modals/CreateDisciplineModal";
import DeleteDiscipline from "../shared/DeleteDiscipline";
import { getErrorMessage, initialForm } from "../utils/disciplineUtils";
import StatisticsCard from "../components/static/statisticscard";
import FilterSection from "../components/tables/filtersection";
import DisciplineTable from "../components/tables/DisciplineTable";

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const getStatusLabel = (status) => {
  const labels = {
    warned: "បានព្រមាន",
    resolved: "បានដោះស្រាយ",
    suspended: "បានផ្អាក",
  };
  return labels[status] || status || "—";
};

const StudentDiscipline = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedClassroom, setSelectedClassroom] = useState("all");
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deletingDiscipline, setDeletingDiscipline] = useState(null);
  const [form, setForm] = useState(() => initialForm());

  const showMessage = useCallback((nextMessage) => {
    setMessage(nextMessage);
    window.setTimeout(() => setMessage(""), 4000);
  }, []);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const response = await studentServicesService.getDisciplines();
      setRecords(getList(response));
    } catch (error) {
      console.warn("Failed to load discipline records", error);
      setRecords([]);
      showMessage(`❌ ${getErrorMessage(error)}`);
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  const loadOptions = useCallback(async () => {
    setStudentsLoading(true);
    setStudentsError("");
    const errors = [];
    const [studentsResponse, classroomsResponse] = await Promise.all([
      studentService.getStudents().catch((error) => {
        errors.push(error);
        return null;
      }),
      academicService.getClassrooms().catch((error) => {
        errors.push(error);
        return null;
      }),
    ]);

    setStudents(getList(studentsResponse));
    setClassrooms(getList(classroomsResponse));
    if (errors.length > 0) {
      console.warn("Failed to load discipline form options", errors);
      setStudentsError("មិនអាចទាញយកបញ្ជីសិស្ស ឬថ្នាក់បានទេ។");
    }
    setStudentsLoading(false);
  }, []);

  useEffect(() => {
    loadRecords();
    loadOptions();
  }, [loadOptions, loadRecords]);

  const filteredRecords = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();

    return records.filter((record) => {
      const classroom = record.classroom || record.class || "";
      const matchesSearch =
        !query ||
        [
          record.student_name,
          record.code,
          classroom,
          record.infraction,
        ].some((value) => String(value ?? "").toLowerCase().includes(query));
      const matchesSeverity =
        selectedSeverity === "all" || record.severity === selectedSeverity;
      const matchesStatus =
        selectedStatus === "all" || record.status === selectedStatus;
      const matchesClassroom =
        selectedClassroom === "all" || classroom === selectedClassroom;

      return (
        matchesSearch && matchesSeverity && matchesStatus && matchesClassroom
      );
    });
  }, [
    records,
    appliedSearch,
    selectedSeverity,
    selectedStatus,
    selectedClassroom,
  ]);

  const stats = useMemo(
    () => ({
      total: records.length,
      warned: records.filter((record) => record.status === "warned").length,
      resolved: records.filter((record) => record.status === "resolved").length,
      suspended: records.filter((record) => record.status === "suspended").length,
    }),
    [records]
  );

  const classroomOptions = useMemo(
    () =>
      [...new Set(records.map((record) => record.classroom || record.class))]
        .filter(Boolean)
        .sort(),
    [records]
  );

  const handleResetFilters = () => {
    setSearchQuery("");
    setAppliedSearch("");
    setSelectedSeverity("all");
    setSelectedStatus("all");
    setSelectedClassroom("all");
  };

  const handleCreateDiscipline = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStudentsError("");
    try {
      await studentServicesService.createDiscipline(form);
      setIsCreateModalOpen(false);
      setForm(initialForm());
      showMessage("✅ បានកត់ត្រាវិន័យសិស្សជោគជ័យ");
      await loadRecords();
    } catch (error) {
      setStudentsError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleExportExcel = () => {
    exportRowsToExcel({
      fileName: "student-discipline.xlsx",
      sheetName: "Discipline",
      columns: [
        { key: "student_name", label: "ឈ្មោះសិស្ស", width: 24 },
        {
          key: "classroom",
          label: "ថ្នាក់",
          width: 16,
          value: (record) => record.classroom || record.class || "—",
        },
        { key: "infraction", label: "បទល្មើស", width: 36 },
        { key: "severity", label: "កម្រិត", width: 16 },
        {
          key: "date",
          label: "កាលបរិច្ឆេទ",
          width: 18,
          value: (record) => formatDateValue(record.date),
        },
        {
          key: "status",
          label: "ស្ថានភាព",
          width: 18,
          value: (record) => getStatusLabel(record.status),
        },
      ],
      rows: filteredRecords,
    });
  };

  const handleExportPdf = () => {
    printKhmerDocument({
      title: "របាយការណ៍កំណត់ត្រាវិន័យសិស្ស",
      subtitleLines: ["បញ្ជីកំណត់ត្រាវិន័យសិស្ស"],
      orientation: "landscape",
      columns: [
        { label: "សិស្ស", width: 20, align: "left" },
        { label: "ថ្នាក់", width: 12, align: "center" },
        { label: "បទល្មើស", width: 32, align: "left" },
        { label: "កម្រិត", width: 12, align: "center" },
        { label: "កាលបរិច្ឆេទ", width: 12, align: "center" },
        { label: "ស្ថានភាព", width: 12, align: "center" },
      ],
      rows: filteredRecords.map((record) => [
        record.student_name || "—",
        record.classroom || record.class || "—",
        record.infraction || "—",
        record.severity || "—",
        formatDateValue(record.date),
        getStatusLabel(record.status),
      ]),
    });
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-amber-100 bg-amber-50 p-2.5 text-amber-500 shadow-sm">
              <ShieldAlert className="h-5 w-5 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]" />
            </span>
            <h1 className="text-2xl font-bold leading-tight text-slate-900">
              ការគ្រប់គ្រងវិន័យសិស្ស
            </h1>
          </div>
          <p className="mt-2 text-[14px] text-slate-500">
            គ្រប់គ្រង និងតាមដានកំណត់ត្រាវិន័យសិស្ស
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={loading || filteredRecords.length === 0}
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[14px] font-semibold text-emerald-700 transition-all hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={loading || filteredRecords.length === 0}
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[14px] font-semibold text-rose-700 transition-all hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileDown className="h-4 w-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-5 py-2.5 text-[14px] font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md active:scale-95"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>បន្ថែមកំណត់ត្រាវិន័យ</span>
          </button>
        </div>
      </header>

      {message && (
        <div
          role="status"
          className={`flex animate-fade-in items-center gap-2 rounded-xl border p-4 text-[13px] font-semibold ${
            message.includes("✅")
              ? "border-emerald-200 bg-emerald-50 text-emerald-600"
              : "border-rose-200 bg-rose-50 text-rose-600"
          }`}
        >
          {message}
        </div>
      )}

      <StatisticsCard stats={stats} />

      <FilterSection
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setAppliedSearch(value);
        }}
        onSearchSubmit={setAppliedSearch}
        selectedSeverity={selectedSeverity}
        onSeverityChange={setSelectedSeverity}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedClassroom={selectedClassroom}
        onClassroomChange={setSelectedClassroom}
        classrooms={classroomOptions}
        onResetFilters={handleResetFilters}
      />

      <DisciplineTable
        disciplines={filteredRecords}
        loading={loading}
        onDeleteClick={setDeletingDiscipline}
      />

      <CreateDisciplineModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateDiscipline}
        form={form}
        setForm={setForm}
        students={students}
        classrooms={classrooms}
        studentsLoading={studentsLoading}
        studentsError={studentsError}
        saving={saving}
      />

      {deletingDiscipline && (
        <DeleteDiscipline
          discipline={deletingDiscipline}
          onClose={() => setDeletingDiscipline(null)}
          onSuccess={(successMessage) => {
            showMessage(`✅ ${successMessage}`);
            loadRecords();
          }}
        />
      )}
    </div>
  );
};

export default StudentDiscipline;
