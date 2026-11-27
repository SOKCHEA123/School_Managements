import axiosClient from '../config/axiosClient';

const studentService = {
  // ទាញយកព័ត៌មាន Profile របស់សិស្សដែលកំពុង Login
  getProfile: () => {
    return axiosClient.get('/portal/my-profile');
  },

  // ទាញយកពិន្ទុរបស់សិស្សដែលកំពុង Login ពី Backend
  getGrades: () => {
    return axiosClient.get('/portal/my-grades');
  },

  // ទាញយកវត្តមានរបស់សិស្ស
  getAttendance: () => {
    return axiosClient.get('/portal/my-attendance');
  },
};

export default studentService;
