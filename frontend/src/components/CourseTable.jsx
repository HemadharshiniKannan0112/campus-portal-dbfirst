import { formatDate } from '../utils/format';

/**
 * Course list. Edit / Delete buttons are rendered only when canEdit is true (Teachers).
 * Students get the same data in a read-only view.
 */
export default function CourseTable({ courses, canEdit, onEdit, onDelete }) {
  if (!courses.length) {
    return (
      <div className="empty-state" id="empty-courses">
        <h3>No courses found</h3>
        <p className="muted">Try a different search or department filter.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table" id="courses-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Course</th>
            <th>Department</th>
            <th>Instructor</th>
            <th className="num">Credits</th>
            <th className="num">Capacity</th>
            <th>Starts</th>
            {canEdit && <th className="actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.courseId} data-testid={`course-row-${c.courseCode}`}>
              <td><span className="code-chip">{c.courseCode}</span></td>
              <td>
                <div className="cell-title">{c.title}</div>
                {c.description && <div className="cell-sub">{c.description}</div>}
              </td>
              <td><span className="dept-tag">{c.departmentCode || '—'}</span> <span className="cell-sub-inline">{c.departmentName}</span></td>
              <td>{c.instructorName}</td>
              <td className="num">{c.credits}</td>
              <td className="num">{c.capacity}</td>
              <td className="nowrap">{formatDate(c.startDate)}</td>
              {canEdit && (
                <td className="actions-col">
                  <button type="button" className="btn btn-sm btn-outline" data-testid={`edit-${c.courseCode}`} onClick={() => onEdit(c)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-danger" data-testid={`delete-${c.courseCode}`} onClick={() => onDelete(c)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
