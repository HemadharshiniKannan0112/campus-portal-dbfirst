import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CoursesPage from '../pages/CoursesPage';
import courseService from '../services/courseService';
import departmentService from '../services/departmentService';
import { renderWithProviders, teacher, student, sampleCourses, sampleDepartments, axiosError } from './testUtils';

jest.mock('../services/courseService');
jest.mock('../services/departmentService');

describe('CoursesPage', () => {
  beforeEach(() => {
    departmentService.getAll.mockResolvedValue(sampleDepartments);
    courseService.getAll.mockResolvedValue(sampleCourses);
  });
  afterEach(() => jest.clearAllMocks());

  test('loads and displays courses from the API (successful response)', async () => {
    renderWithProviders(<CoursesPage />, { user: student });

    expect(await screen.findByTestId('course-row-CSE101')).toBeInTheDocument();
    expect(screen.getByTestId('course-row-MTH150')).toBeInTheDocument();
    expect(screen.getByText('2 courses')).toBeInTheDocument();
  });

  test('Student sees a read-only notice and no CRUD controls', async () => {
    renderWithProviders(<CoursesPage />, { user: student });
    await screen.findByTestId('course-row-CSE101');

    expect(screen.getByRole('note')).toHaveTextContent(/read-only access/i);
    expect(screen.queryByRole('button', { name: /add course/i })).not.toBeInTheDocument();
    expect(screen.queryByTestId('edit-CSE101')).not.toBeInTheDocument();
    expect(screen.queryByTestId('delete-CSE101')).not.toBeInTheDocument();
  });

  test('Teacher sees Add, Edit and Delete controls', async () => {
    renderWithProviders(<CoursesPage />, { user: teacher });
    await screen.findByTestId('course-row-CSE101');

    expect(screen.getByRole('button', { name: /add course/i })).toBeInTheDocument();
    expect(screen.getByTestId('edit-CSE101')).toBeInTheDocument();
    expect(screen.getByTestId('delete-MTH150')).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  test('shows the API error message when loading fails (error response)', async () => {
    courseService.getAll.mockRejectedValue(axiosError(500, { title: 'Server Error', detail: 'An unexpected error occurred. Please try again later.' }));

    renderWithProviders(<CoursesPage />, { user: teacher });

    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('Teacher can create a course through the form', async () => {
    courseService.create.mockResolvedValue({ courseId: 3, courseCode: 'CSE330' });
    renderWithProviders(<CoursesPage />, { user: teacher });
    await screen.findByTestId('course-row-CSE101');

    await userEvent.click(screen.getByRole('button', { name: /add course/i }));
    const dialog = screen.getByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('Course code'), 'CSE330');
    await userEvent.selectOptions(within(dialog).getByLabelText('Department'), '1');
    await userEvent.type(within(dialog).getByLabelText('Course title'), 'Cloud Computing');
    await userEvent.type(within(dialog).getByLabelText('Instructor'), 'Dr. Meera Raman');
    await userEvent.type(within(dialog).getByLabelText('Start date'), '2027-02-01');
    await userEvent.click(screen.getByRole('button', { name: 'Create course' }));

    await waitFor(() => expect(courseService.create).toHaveBeenCalledWith(expect.objectContaining({
      courseCode: 'CSE330', title: 'Cloud Computing', departmentId: '1', startDate: '2027-02-01'
    })));
    expect(await screen.findByText('Course CSE330 created.')).toBeInTheDocument();
  });

  test('form shows validation errors and does not call the API when fields are empty', async () => {
    renderWithProviders(<CoursesPage />, { user: teacher });
    await screen.findByTestId('course-row-CSE101');

    await userEvent.click(screen.getByRole('button', { name: /add course/i }));
    await userEvent.click(screen.getByRole('button', { name: 'Create course' }));

    expect(screen.getByText('Course code is required.')).toBeInTheDocument();
    expect(screen.getByText('Select a department.')).toBeInTheDocument();
    expect(courseService.create).not.toHaveBeenCalled();
  });

  test('server conflict while saving is shown inside the form', async () => {
    courseService.update.mockRejectedValue(axiosError(409, { detail: "A course with code 'MTH150' already exists." }));
    renderWithProviders(<CoursesPage />, { user: teacher });
    await screen.findByTestId('course-row-CSE101');

    await userEvent.click(screen.getByTestId('edit-CSE101'));
    const code = screen.getByLabelText('Course code');
    await userEvent.clear(code);
    await userEvent.type(code, 'MTH150');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText("A course with code 'MTH150' already exists.")).toBeInTheDocument();
  });

  test('Teacher can delete a course after confirming', async () => {
    courseService.remove.mockResolvedValue(true);
    renderWithProviders(<CoursesPage />, { user: teacher });
    await screen.findByTestId('course-row-CSE101');

    await userEvent.click(screen.getByTestId('delete-CSE101'));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(courseService.remove).toHaveBeenCalledWith(1));
    expect(await screen.findByText('Course CSE101 deleted.')).toBeInTheDocument();
  });
});
