import API from '../api';

export const staffService = {
  getStaff: async (params = {}) => {
    const response = await API.get('/admin/staff', { params });
    return response.data;
  },
};

export default staffService;
