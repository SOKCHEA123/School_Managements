// utils/attendanceHelpers.js
export const DEFAULT_MOCK_DATA = [
  { id: 1, name: 'លោកគ្រូ សុខ ចាន់ដារ៉ា', subject: 'គណិតវិទ្យា', shift: 'ព្រឹក', time: '06:50 AM', status: 'present' },
  { id: 2, name: 'អ្នកគ្រូ កែវ វិសាល', subject: 'រូបវិទ្យា', shift: 'ព្រឹក', time: '07:10 AM', status: 'late' },
  { id: 3, name: 'លោកគ្រូ ហេង សម្បត្តិ', subject: 'គីមីវិទ្យា', shift: 'រសៀល', time: '01:00 PM', status: 'present' },
  { id: 4, name: 'អ្នកគ្រូ ចាន់ ស្រីនាង', subject: 'អក្សរសាស្ត្រខ្មែរ', shift: 'ព្រឹក', time: '--:--', status: 'permission' },
];

export const getStatusConfig = (status) => {
  const configs = {
    present: { label: 'មកទាន់ពេល', color: 'emerald', icon: 'CheckCircle2' },
    late: { label: 'មកយឺត', color: 'blue', icon: 'Clock' },
    permission: { label: 'សុំច្បាប់', color: 'amber', icon: 'FileText' },
    absent: { label: 'អវត្តមាន', color: 'rose', icon: 'XCircle' },
  };
  return configs[status] || configs.absent;
};