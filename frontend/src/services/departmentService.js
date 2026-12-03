import apiClient from '../api/apiClient';

const departmentService = {
  async getAll() {
    const { data } = await apiClient.get('/departments');
    return data;
  },
  async getStats() {
    const { data } = await apiClient.get('/dashboard/stats');
    return data;
  }
};

export default departmentService;
