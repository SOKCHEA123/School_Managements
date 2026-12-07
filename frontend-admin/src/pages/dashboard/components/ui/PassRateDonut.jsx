import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { cardClass } from '../../utils/chartPalette';

const PassRateDonut = ({ classPerformance = [], passRate = 0 }) => {
  const passByClassData = classPerformance.filter((c) => c.pass_rate > 0);
  const donutClassData =
    passByClassData.length > 0
      ? passByClassData
      : [{ name: 'មិនទាន់មានទិន្នន័យ', pass_rate: 1, color: '#e2e8f0' }];

  return (
    <div className={`${cardClass} p-5`}>
      <h3 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">
        អត្រាជាប់តាមថ្នាក់
      </h3>
      <div className="flex items-center gap-3">
        <div className="relative w-36 h-36 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutClassData}
                dataKey="pass_rate"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={60}
                paddingAngle={passByClassData.length > 1 ? 2 : 0}
                strokeWidth={0}
              >
                {donutClassData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color || '#3b82f6'} />
                ))}
              </Pie>
              {passByClassData.length > 0 && (
                <Tooltip
                  formatter={(val, name) => [`${val}%`, `ថ្នាក់ ${name}`]}
                  contentStyle={{
                    borderRadius: 10,
                    fontSize: 12,
                    fontFamily: 'Kantumruy Pro',
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
              {passRate}%
            </span>
            <span className="text-[10px] font-semibold text-slate-400">អត្រាជាប់រួម</span>
          </div>
        </div>

        <div className="flex-1 space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {classPerformance.slice(0, 6).map((cls) => (
            <div key={cls.id} className="flex items-center justify-between gap-2 text-[12px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cls.color || '#3b82f6' }}
                />
                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {cls.name}
                </span>
              </div>
              <span className="font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                {cls.pass_rate}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PassRateDonut;
