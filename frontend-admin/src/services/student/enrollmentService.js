import API from '../api';

export const enrollmentService = {
  getEnrollments: async (params = {}) => {
    const res = await API.get('/admin/enrollments', { params });
    return res.data;
  },
  getEnrollment: async (id) => {
    const res = await API.get(`/admin/enrollments/${id}`);
    return res.data;
  },
  createEnrollment: async (data) => {
    const res = await API.post('/admin/enrollments', data);
    return res.data;
  },
  updateEnrollment: async (id, data) => {
    const res = await API.put(`/admin/enrollments/${id}`, data);
    return res.data;
  },
  deleteEnrollment: async (id) => {
    const res = await API.delete(`/admin/enrollments/${id}`);
    return res.data;
  },
  approveEnrollment: async (id, data = {}) => {
    const res = await API.post(`/admin/enrollments/${id}/approve`, data);
    return res.data;
  },
};

export default enrollmentService;
