import apiClient from '../api/apiClient';

/** CRUD calls for course records. Create/Update/Delete succeed only for Teachers (enforced by the API). */
const courseService = {
  async getAll({ search = '', departmentId = '' } = {}) {
    const params = {};
    if (search) params.search = search;
    if (departmentId) params.departmentId = departmentId;
    const { data } = await apiClient.get('/courses', { params });
    return data;
  },

  async getById(id) {
    const { data } = await apiClient.get(`/courses/${id}`);
    return data;
  },

  async create(course) {
    const { data } = await apiClient.post('/courses', normalise(course));
    return data;
  },

  async update(id, course) {
    const { data } = await apiClient.put(`/courses/${id}`, normalise(course));
    return data;
  },

  async remove(id) {
    await apiClient.delete(`/courses/${id}`);
    return true;
  }
};

function normalise(course) {
  return {
    courseCode: course.courseCode?.trim(),
    title: course.title?.trim(),
    description: course.description?.trim() || null,
    credits: Number(course.credits),
    capacity: Number(course.capacity),
    instructorName: course.instructorName?.trim(),
    startDate: course.startDate || null,
    departmentId: Number(course.departmentId)
  };
}

export default courseService;
