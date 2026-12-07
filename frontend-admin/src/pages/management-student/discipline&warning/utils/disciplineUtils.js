export const initialForm = () => ({
  student_id: '',
  student_name: '',
  classroom: '',
  infraction: '',
  severity: 'ស្រាល',
  date: new Date().toISOString().slice(0, 10),
  status: 'warned',
});

export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'មិនអាចដំណើរការកំណត់ត្រាវិន័យបានទេ';