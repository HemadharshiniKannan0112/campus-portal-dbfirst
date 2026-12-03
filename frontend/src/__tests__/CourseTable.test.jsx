import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CourseTable from '../components/CourseTable';
import { sampleCourses } from './testUtils';

describe('CourseTable', () => {
  test('renders one row per course with department and instructor', () => {
    render(<CourseTable courses={sampleCourses} canEdit={false} onEdit={jest.fn()} onDelete={jest.fn()} />);

    const row = screen.getByTestId('course-row-CSE101');
    expect(within(row).getByText('Introduction to Programming')).toBeInTheDocument();
    expect(within(row).getByText('Computer Science & Engineering')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3); // header + 2
  });

  test('Student view (canEdit=false) hides Edit and Delete buttons', () => {
    render(<CourseTable courses={sampleCourses} canEdit={false} onEdit={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Actions')).not.toBeInTheDocument();
  });

  test('Teacher view (canEdit=true) shows Edit and Delete for each row and fires callbacks', async () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(<CourseTable courses={sampleCourses} canEdit onEdit={onEdit} onDelete={onDelete} />);

    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
    await userEvent.click(screen.getByTestId('edit-CSE101'));
    await userEvent.click(screen.getByTestId('delete-MTH150'));

    expect(onEdit).toHaveBeenCalledWith(sampleCourses[0]);
    expect(onDelete).toHaveBeenCalledWith(sampleCourses[1]);
  });

  test('shows an empty state when there are no courses', () => {
    render(<CourseTable courses={[]} canEdit onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('No courses found')).toBeInTheDocument();
  });
});
