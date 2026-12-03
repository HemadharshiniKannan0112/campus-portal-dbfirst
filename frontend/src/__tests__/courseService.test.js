import courseService from '../services/courseService';
import apiClient from '../api/apiClient';
import { axiosError } from './testUtils';

jest.mock('../api/apiClient', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() }
}));

describe('courseService', () => {
  afterEach(() => jest.clearAllMocks());

  test('getAll returns the course list on a successful response', async () => {
    apiClient.get.mockResolvedValue({ data: [{ courseId: 1, courseCode: 'CSE101' }] });

    const result = await courseService.getAll({ search: 'cse', departmentId: 1 });

    expect(apiClient.get).toHaveBeenCalledWith('/courses', { params: { search: 'cse', departmentId: 1 } });
    expect(result).toEqual([{ courseId: 1, courseCode: 'CSE101' }]);
  });

  test('getAll omits empty filters', async () => {
    apiClient.get.mockResolvedValue({ data: [] });
    await courseService.getAll();
    expect(apiClient.get).toHaveBeenCalledWith('/courses', { params: {} });
  });

  test('create sends a normalised payload and returns the created course', async () => {
    apiClient.post.mockResolvedValue({ data: { courseId: 9, courseCode: 'CSE330' } });

    const created = await courseService.create({
      courseCode: ' CSE330 ', title: ' Cloud ', description: '', credits: '3', capacity: '60',
      instructorName: ' Dr. X ', startDate: '2027-02-01', departmentId: '1'
    });

    expect(apiClient.post).toHaveBeenCalledWith('/courses', {
      courseCode: 'CSE330', title: 'Cloud', description: null, credits: 3, capacity: 60,
      instructorName: 'Dr. X', startDate: '2027-02-01', departmentId: 1
    });
    expect(created.courseId).toBe(9);
  });

  test('update calls PUT with the id', async () => {
    apiClient.put.mockResolvedValue({ data: { courseId: 4 } });
    await courseService.update(4, { courseCode: 'A1B', credits: 1, capacity: 1, departmentId: 1 });
    expect(apiClient.put).toHaveBeenCalledWith('/courses/4', expect.objectContaining({ courseCode: 'A1B' }));
  });

  test('remove calls DELETE and resolves true', async () => {
    apiClient.delete.mockResolvedValue({ status: 204 });
    await expect(courseService.remove(3)).resolves.toBe(true);
    expect(apiClient.delete).toHaveBeenCalledWith('/courses/3');
  });

  test('propagates a 403 error when a student tries to create a course', async () => {
    apiClient.post.mockRejectedValue(axiosError(403, ''));
    await expect(courseService.create({ courseCode: 'X12' })).rejects.toMatchObject({ response: { status: 403 } });
  });

  test('propagates a 404 error from getById', async () => {
    apiClient.get.mockRejectedValue(axiosError(404, { detail: 'Course with id 99 was not found.' }));
    await expect(courseService.getById(99)).rejects.toMatchObject({ response: { status: 404 } });
  });
});
