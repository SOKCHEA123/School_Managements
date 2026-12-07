import React from 'react';
import { TrendingUp } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from 'recharts';
import { cardClass } from '../../utils/chartPalette';

const SubjectBarChart = ({ subjectAverages = [] }) => {
  return (
    <div className={`${cardClass} p-5 lg:col-span-5 flex flex-col`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
          មធ្យមភាគតាមមុខវិជ្ជា
        </h3>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[12px] font-medium bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20">
          <TrendingUp className="w-3.5 h-3.5" />
          0 - 100%
        </span>
      </div>
      <div className="flex-1 min-h-[220px] w-full">
        {subjectAverages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">
            មិនទាន់មានទិន្នន័យមុខវិជ្ជា
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={subjectAverages} margin={{ top: 20, right: 8, left: -18, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.18} />
              <XAxis
                dataKey="shortName"
                tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'Kantumruy Pro' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val) => [`${val}%`, 'មធ្យមភាគ']}
                contentStyle={{
                  borderRadius: 10,
                  fontSize: 12,
                  fontFamily: 'Kantumruy Pro',
                }}
              />
              <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={38}>
                {subjectAverages.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="average"
                  position="top"
                  formatter={(v) => `${v}%`}
                  style={{ fontSize: 11, fontWeight: 700, fill: '#475569' }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default SubjectBarChart;
