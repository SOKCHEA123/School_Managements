import React from 'react';
import { cardClass } from '../../utils/chartPalette';

// Sparkline (ដូចដើម)
const MiniTrendSparkline = ({ points = [], positive = true }) => {
  const data = points.length >= 2 ? points : positive ? [55, 62, 60, 70, 68, 76] : [65, 60, 58, 52, 55, 48];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 72;
  const height = 22;
  const coords = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * (width - 6) + 3;
    const y = height - 4 - ((val - min) / range) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const stroke = positive ? '#10b981' : '#f43f5e';
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto overflow-visible">
      <polyline fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" points={coords.join(' ')} />
      {coords.map((pt, i) => {
        const [cx, cy] = pt.split(',');
        return <circle key={i} cx={cx} cy={cy} r="1.8" fill={stroke} />;
      })}
    </svg>
  );
};

const SkeletonRow = () => (
  <tr>
    <td colSpan={7} className="py-3 px-5">
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
    </td>
  </tr>
);

const ClassTable = ({ classPerformance, loading, onViewDetails }) => {
  return (
    <div className={`${cardClass} lg:col-span-8 overflow-hidden flex flex-col`}>
      <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 gap-2 flex-wrap">
        <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
          ទិដ្ឋភាពទូទៅតាមថ្នាក់រៀន
        </h3>
        <button
          type="button"
          onClick={onViewDetails}
          className="text-[12.5px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          មើលលម្អិត
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-[14px] text-center whitespace-nowrap font-khmer">
          <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[13.5px] sm:text-[14px] font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-5 py-3.5 text-left">ថ្នាក់</th>
              <th className="px-3 py-3.5">សិស្សសរុប</th>
              <th className="px-3 py-3.5">មធ្យមភាគ</th>
              <th className="px-3 py-3.5">អត្រាជាប់</th>
              <th className="px-3 py-3.5">និទ្ទេសល្អ</th>
              <th className="px-3 py-3.5">អត្រាធ្លាក់</th>
              <th className="px-4 py-3.5">និន្នាការ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
            {loading ? (
              <>
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </>
            ) : classPerformance.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-slate-400 text-sm">
                  មិនទាន់មានទិន្នន័យថ្នាក់រៀន
                </td>
              </tr>
            ) : (
              classPerformance.slice(0, 8).map((cls) => (
                <tr key={cls.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-3 text-left font-mono font-bold text-blue-600 dark:text-blue-400">{cls.name}</td>
                  <td className="px-3 py-3 tabular-nums font-semibold text-slate-800 dark:text-slate-200">{cls.total_students}</td>
                  <td className="px-3 py-3 tabular-nums font-semibold">{cls.average_score}%</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-[12px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 tabular-nums">
                      {cls.pass_rate}%
                    </span>
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-400">
                    {cls.distinctions} ({cls.distinction_rate}%)
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-[12px] font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 tabular-nums">
                      {cls.fail_rate}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <MiniTrendSparkline points={cls.trend} positive={cls.pass_rate >= 50} />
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

export default ClassTable;