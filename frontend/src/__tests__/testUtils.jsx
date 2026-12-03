import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

export const teacher = { userId: 1, fullName: 'Dr. Meera Raman', designation: 'Teacher', email: 'teacher@campus.edu' };
export const student = { userId: 2, fullName: 'Arjun Kumar', designation: 'Student', email: 'student@campus.edu' };

/** Renders a component with router, toast and a fake auth context for the given user. */
export function renderWithProviders(ui, { user = null, route = '/', auth = {} } = {}) {
  const value = {
    user,
    isAuthenticated: !!user,
    isTeacher: user?.designation === 'Teacher',
    isStudent: user?.designation === 'Student',
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    ...auth
  };
  const result = render(
    <MemoryRouter initialEntries={[route]}>
      <AuthContext.Provider value={value}>
        <ToastProvider>{ui}</ToastProvider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
  return { ...result, auth: value };
}

export const sampleCourses = [
  { courseId: 1, courseCode: 'CSE101', title: 'Introduction to Programming', description: 'Basics', credits: 4, capacity: 120,
    instructorName: 'Dr. Meera Raman', startDate: '2027-01-11', departmentId: 1, departmentName: 'Computer Science & Engineering', departmentCode: 'CSE' },
  { courseId: 2, courseCode: 'MTH150', title: 'Discrete Mathematics', description: '', credits: 3, capacity: 100,
    instructorName: 'Dr. Kavya Nair', startDate: '2027-01-13', departmentId: 2, departmentName: 'Mathematics', departmentCode: 'MTH' }
];

export const sampleDepartments = [
  { departmentId: 1, code: 'CSE', name: 'Computer Science & Engineering', courseCount: 1, totalCredits: 4 },
  { departmentId: 2, code: 'MTH', name: 'Mathematics', courseCount: 1, totalCredits: 3 }
];

/** Builds an error shaped like the ones Axios throws. */
export function axiosError(status, data) {
  const err = new Error(`Request failed with status code ${status}`);
  err.response = { status, data };
  return err;
}
