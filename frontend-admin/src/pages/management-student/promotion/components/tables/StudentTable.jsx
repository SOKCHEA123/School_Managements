import React from 'react';
import { 
  Users, CheckSquare, Square, CheckCircle2, AlertTriangle, 
  XCircle, ArrowRight, Mars, Venus 
} from 'lucide-react';
import { getLetterGrade, getPromotionStatus } from '../../utils/helpers';

const StudentTable = ({
  students, loading, selectedStudentIds, handleToggleStudent,
  handleToggleSelectAll, isAllFilteredSelected, currentClassObj,
  targetClassObj, toClassId
}) => {
  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
        
        {/* THEAD */}
        <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="px-5 py-4 text-center w-12">
              <button 
                type="button" 
                onClick={handleToggleSelectAll} 
                className="p-1 rounded hover:bg-white/20 transition-colors cursor-pointer"
              >
                {isAllFilteredSelected 
                  ? <CheckSquare className="w-4 h-4 text-white" /> 
                  : <Square className="w-4 h-4 text-white/70" />}
              </button>
            </th>
            <th className="px-5 py-4 text-left">អត្តលេខ</th>
            <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
            <th className="px-5 py-4 text-center">ភេទ</th>
            <th className="px-5 py-4 text-center">ថ្នាក់រៀន</th>
            <th className="px-5 py-4 text-center">មធ្យមភាគ</th>
            <th className="px-5 py-4 text-center">និទ្ទេស</th>
            <th className="px-5 py-4 text-center">វត្តមាន</th>
            <th className="px-5 py-4 text-center">ការវាយតម្លៃ</th>
            <th className="px-5 py-4 text-center">ថ្នាក់បន្ទាប់</th>
          </tr>
        </thead>

        {/* TBODY */}
        <tbody className="text-slate-700 dark:text-slate-300 divide-y divide-slate-100 dark:divide-slate-800/60">
          {loading ? (
            <tr>
              {/* ដាក់ div នៅខាងក្នុង td ដើម្បីឱ្យវាចំកណ្តាលស្អាត */}
              <td colSpan="10" className="py-20 px-4">
                <div className="flex flex-col items-center justify-center gap-3 w-full text-center">
                  <div className="w-9 h-9 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">កំពុងទាញយកទិន្នន័យពី Server...</p>
                </div>
              </td>
            </tr>
          ) : students.length === 0 ? (
            <tr>
              {/* ដាក់ div នៅខាងក្នុង td ដើម្បីឱ្យវាចំកណ្តាលស្អាត */}
              <td colSpan="10" className="py-20 px-4">
                <div className="flex flex-col items-center justify-center gap-4 w-full text-center mx-auto">
                  <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-white">មិនមានទិន្នន័យសិស្សដែលត្រូវនឹងតម្រងឡើយ</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">សូមព្យាយាមផ្លាស់ប្តូរតម្រង ឬជ្រើសរើសថ្នាក់ផ្សេង។</p>
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            students.map((st) => {
              const isSelected = selectedStudentIds.includes(st.id);
              const score = Number(st.avg_score || 0);
              const status = getPromotionStatus(score);
              const isEligible = status === 'eligible';
              const isReExam = status === 're_exam';
              const letterGrade = getLetterGrade(score);
              const isFemale = st.gender === 'female' || st.gender === 'ស្រី';

              return (
                <tr
                  key={st.id}
                  onClick={() => handleToggleStudent(st.id)}
                  className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group cursor-pointer ${
                    isSelected ? 'bg-blue-50/40 dark:bg-blue-500/5' : ''
                  }`}
                >
                  <td className="px-5 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => handleToggleStudent(st.id)} className="p-1 rounded cursor-pointer">
                      {isSelected 
                        ? <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" /> 
                        : <Square className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-slate-400" />}
                    </button>
                  </td>
                  
                  <td className="px-5 py-3 font-mono text-[13px] font-semibold text-blue-600 dark:text-blue-400 text-left">
                    {st.student_code || st.student_id_card || `HSS${st.id}`}
                  </td>
                  
                  <td className="px-5 py-3 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 dark:text-white">
                          {st.full_name_km || st.name || 'សិស្ស'}
                        </div>
                        {st.full_name_en && (
                          <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                            {st.full_name_en}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                      isFemale
                        ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                        : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                    }`}>
                      {isFemale ? <Venus className="w-3.5 h-3.5" /> : <Mars className="w-3.5 h-3.5" />}
                      {isFemale ? 'ស្រី' : 'ប្រុស'}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {currentClassObj?.name || '---'}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center font-mono font-bold text-[14px]">
                    <span className={isEligible ? 'text-emerald-600 dark:text-emerald-400' : isReExam ? 'text-amber-500' : 'text-rose-500'}>
                      {score.toFixed(1)}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-black border shadow-sm ${letterGrade.chip}`}>
                      {letterGrade.letter}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center text-[13px] text-slate-500 dark:text-slate-400 font-medium">
                    {st.attendance_rate != null ? `${st.attendance_rate}%` : '—'}
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    {isEligible ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" /> ជាប់
                      </span>
                    ) : isReExam ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20">
                        <AlertTriangle className="w-3.5 h-3.5" /> ប្រឡងសង
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
                        <XCircle className="w-3.5 h-3.5" /> ត្រួតថ្នាក់
                      </span>
                    )}
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 rounded-md">
                        <ArrowRight className="w-3.5 h-3.5" />
                        {toClassId === 'graduated' ? '🎓 បាក់ឌុប' : targetClassObj?.name || '---'}
                      </span>
                    ) : (
                      <span className="text-[12px] text-slate-400 dark:text-slate-500">រក្សានៅដដែល</span>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;