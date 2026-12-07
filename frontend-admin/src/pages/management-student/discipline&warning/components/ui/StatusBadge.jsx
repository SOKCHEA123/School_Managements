import React from 'react';

const StatusBadge = ({ status }) => {
  const getStatusText = () => {
    if (status === 'resolved') return 'បានដោះស្រាយ';
    if (status === 'suspended') return 'ផ្អាក';
    return 'បានព្រមាន';
  };

  return (
    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
      {getStatusText()}
    </span>
  );
};

export default StatusBadge;