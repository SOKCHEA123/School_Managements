import API from '../api';

const buildUpdatePayload = (data) => {
  if (data instanceof FormData) {
    if (!data.has('_method')) {
      data.append('_method', 'PUT');
    }
    return {
      method: 'post',
      payload: data,
      config: {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    };
  }

  return {
    method: 'put',
    payload: data,
    config: {},
  };
};

export const studentService = {
  getStudents: async (params = {}) => {
    const res = await API.get('/admin/students', { params });
    return res.data;
  },
  createStudent: async (data) => {
    const isFormData = data instanceof FormData;
    const res = await API.post(
      '/admin/students',
      data,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
    );
    return res.data;
  },
  getStudent: async (id) => {
    const res = await API.get(`/admin/students/${id}`);
    return res.data;
  },
  updateStudent: async (id, data) => {
    const { method, payload, config } = buildUpdatePayload(data);
    const res = await API[method](`/admin/students/${id}`, payload, config);
    return res.data;
  },
  patchStudent: async (id, data) => {
    const res = await API.patch(`/admin/students/${id}`, data);
    return res.data;
  },
  deleteStudent: async (id) => {
    const res = await API.delete(`/admin/students/${id}`);
    return res.data;
  },
};

export default studentService;