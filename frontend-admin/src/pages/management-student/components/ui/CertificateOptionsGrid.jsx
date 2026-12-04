import React from 'react';
import StudyConfirmOptionCard from './StudyConfirmOptionCard';
import HonorStudentOptionCard from './HonorStudentOptionCard';
import IdentityConfirmOptionCard from './IdentityConfirmOptionCard';

const CertificateOptionsGrid = ({ onSelectType }) => {
  const handlePreview = (certificateType) => {
    if (typeof onSelectType === 'function') {
      onSelectType(certificateType);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-khmer">
      <StudyConfirmOptionCard onPreview={handlePreview} />
      <HonorStudentOptionCard onPreview={handlePreview} />
      <IdentityConfirmOptionCard onPreview={handlePreview} />
    </div>
  );
};

export default CertificateOptionsGrid;