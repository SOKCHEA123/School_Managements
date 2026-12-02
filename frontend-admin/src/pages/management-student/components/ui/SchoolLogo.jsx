import React, { useState } from 'react';
import { Users } from 'lucide-react';

const SchoolLogo = ({ size = 'w-12 h-12' }) => {
  const [broken, setBroken] = useState(false);

  if (broken) {
    return (
      <div className={`${size} rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0`}>
        <Users className="w-6 h-6 text-white" />
      </div>
    );
  }

  return (
    <img
      src="/images/school-logo.png"
      alt="វិទ្យាល័យ ហ៊ុន សែន ស្នួល"
      className={`${size} rounded-2xl object-cover shadow-lg shrink-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700`}
      onError={() => setBroken(true)}
    />
  );
};

export default SchoolLogo;
