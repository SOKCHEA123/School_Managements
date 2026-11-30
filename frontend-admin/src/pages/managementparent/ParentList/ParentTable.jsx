import React from 'react';
import { Edit, Trash2, Users, Phone, MapPin, GraduationCap, Loader2 } from 'lucide-react';

const ParentTable = ({ parents = [], loading = false, onEdit, onDelete }) => {
  const getInitials = (name = '') => {
    const trimmed = name.trim();
    if (!trimmed) return 'P';
    return trimmed.slice(0, 2);
  };

  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-200">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
       <thead>
  <tr className="bg-gradient-to-r from-slate-50 via-slate-50/95 to-blue-50/40 dark:from-slate-900/80 dark:via-slate-900/70 dark:to-slate-800/60 text-slate-600 dark:text-slate-300 text-xs font-bold tracking-normal normal-case border-b border-slate-200/90 dark:border-slate-700/80 select-none">
    <th className="px-6 py-4 whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80" />
                    ឈ្មោះអាណាព្យាបាល
                </span>
                </th>
                <th className="px-6 py-4 whitespace-nowrap">លេខទូរស័ព្ទ</th>
                <th className="px-6 py-4 whitespace-nowrap">មុខរបរ</th>
                <th className="px-6 py-4 whitespace-nowrap">អាណាព្យាបាលរបស់សិស្ស</th>
                <th className="px-6 py-4 whitespace-nowrap">ថ្នាក់រៀន</th>
                <th className="px-6 py-4 whitespace-nowrap">អាសយដ្ឋាន</th>
                <th className="px-6 py-4 whitespace-nowrap text-center">សកម្មភាព</th>
            </tr>
            </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs text-slate-700 dark:text-slate-300">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="inline-flex flex-col items-center gap-2.5 text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                    <span className="text-xs font-medium">កំពុងទាញទិន្នន័យអាណាព្យាបាល...</span>
                  </div>
                </td>
              </tr>
            ) : parents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="inline-flex flex-col items-center gap-2 text-slate-400">
                    <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                      <Users className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      មិនមានទិន្នន័យអាណាព្យាបាលទេ
                    </p>
                    <p className="text-[11px] text-slate-400">
                      សូមពិនិត្យពាក្យស្វែងរក ឬបន្ថែមអាណាព្យាបាលថ្មី
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              parents.map((p) => (
                <tr
                  key={p.id}
                  className="group hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors duration-150"
                >
                  {/* ឈ្មោះអាណាព្យាបាល + Avatar */}
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 dark:from-blue-500/20 dark:to-indigo-500/20 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(p.name_km || p.name_en)}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {p.name_km || '-'}
                        </div>
                        {p.name_en && (
                          <div className="text-[11px] text-slate-400 font-normal">
                            {p.name_en}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* លេខទូរស័ព្ទ */}
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 font-mono text-xs font-semibold">
                      <Phone className="w-3 h-3 opacity-80" />
                      {p.phone || '-'}
                    </span>
                  </td>

                  {/* មុខរបរ */}
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs font-medium">
                      {p.occupation || '-'}
                    </span>
                  </td>

                  {/* អាណាព្យាបាលរបស់សិស្ស */}
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-xs text-slate-900 dark:text-white">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{p.student_name || '-'}</span>
                    </div>
                  </td>

                  {/* ថ្នាក់រៀន */}
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                      {p.classroom || '-'}
                    </span>
                  </td>

                  {/* អាសយដ្ឋាន */}
                  <td className="px-6 py-3.5">
                    <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-[220px] truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{p.address || '-'}</span>
                    </div>
                  </td>

                  {/* សកម្មភាព */}
                  <td className="px-6 py-3.5 text-center whitespace-nowrap">
                    <div className="inline-flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(p)}
                        className="p-2 rounded-xl text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white border border-blue-200/80 dark:border-blue-800/50 transition-all duration-150 cursor-pointer active:scale-95"
                        title="កែប្រែ"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(p)}
                        className="p-2 rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white border border-rose-200/80 dark:border-rose-800/50 transition-all duration-150 cursor-pointer active:scale-95"
                        title="លុប"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ParentTable;