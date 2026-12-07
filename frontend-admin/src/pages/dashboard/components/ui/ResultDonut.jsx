import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { cardClass } from '../../utils/chartPalette';

const ResultDonut = ({ resultSummary = [], gradedStudents = 0, totalStudents = 0 }) => {
  const hasResultCounts = resultSummary.some((r) => r.count > 0);
  const donutResultData = hasResultCounts
    ? resultSummary.filter((r) => r.count > 0)
    : [{ key: 'empty', label: 'មិនទាន់មានទិន្នន័យ', count: 1, color: '#e2e8f0' }];

  return (
    <div className={`${cardClass} p-5 lg:col-span-4 flex flex-col`}>
      <h3 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">
        សង្ខេបលទ្ធផលសិក្សា
      </h3>
      <div className="flex-1 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-44 h-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutResultData}
                dataKey="count"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={76}
                paddingAngle={hasResultCounts ? 2 : 0}
                strokeWidth={0}
              >
                {donutResultData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              {hasResultCounts && (
                <Tooltip
                  formatter={(value, name) => [`${value} នាក់`, name]}
                  contentStyle={{
                    borderRadius: 10,
                    fontSize: 12,
                    fontFamily: 'Kantumruy Pro',
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {gradedStudents || totalStudents}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">សរុប</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          {resultSummary.map((item) => (
            <div key={item.key} className="flex items-start gap-2 text-[12px]">
              <span
                className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {item.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {item.count} នាក់ ({item.percent}%)
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResultDonut;
