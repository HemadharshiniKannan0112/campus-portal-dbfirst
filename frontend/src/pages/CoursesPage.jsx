import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import courseService from '../services/courseService';
import departmentService from '../services/departmentService';
import CourseTable from '../components/CourseTable';
import CourseFormModal from '../components/CourseFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

/**
 * Course catalogue. Everybody can browse; only Teachers see Add / Edit / Delete controls.
 * (The API enforces the same rule, so hiding the buttons is a usability feature, not the security boundary.)
 */
export default function CoursesPage() {
  const { isTeacher } = useAuth();
  const { notify } = useToast();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, course = edit
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const load = useCallback(async (filters) => {
    setLoading(true);
    setError('');
    try {
      setCourses(await courseService.getAll(filters));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load courses.'));
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    departmentService.getAll().then(setDepartments).catch(() => setDepartments([]));
  }, []);

  // Debounced search / filter
  useEffect(() => {
    const t = setTimeout(() => load({ search, departmentId }), 250);
    return () => clearTimeout(t);
  }, [search, departmentId, load]);

  const save = async (form) => {
    try {
      if (editing?.courseId) {
        await courseService.update(editing.courseId, form);
        notify(`Course ${form.courseCode.toUpperCase()} updated.`);
      } else {
        await courseService.create(form);
        notify(`Course ${form.courseCode.toUpperCase()} created.`);
      }
      setEditing(null);
      load({ search, departmentId });
    } catch (err) {
      err.userMessage = getErrorMessage(err, 'Could not save the course.');
      throw err;
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      await courseService.remove(deleting.courseId);
      notify(`Course ${deleting.courseCode} deleted.`);
      setDeleting(null);
      load({ search, departmentId });
    } catch (err) {
      notify(getErrorMessage(err, 'Could not delete the course.'), 'error');
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1>Courses</h1>
          <p className="muted">{isTeacher ? 'Manage the official course records.' : 'Browse the official course catalogue.'}</p>
        </div>
        {isTeacher ? (
          <button id="add-course-button" type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            + Add course
          </button>
        ) : (
          <div id="read-only-notice" className="readonly-note" role="note">
            <strong>Read-only access.</strong> Students can view records; only teachers can make changes.
          </div>
        )}
      </section>

      <div className="toolbar">
        <input id="search-input" type="search" className="search" placeholder="Search by code, title or instructor…"
               value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search courses" />
        <select id="department-filter" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} aria-label="Filter by department">
          <option value="">All departments</option>
          {departments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
        </select>
        <span className="muted result-count">{loading ? '' : `${courses.length} course${courses.length === 1 ? '' : 's'}`}</span>
      </div>

      <Alert id="courses-error">{error}</Alert>
      {loading ? <Spinner label="Loading courses…" /> : !error && (
        <CourseTable courses={courses} canEdit={isTeacher} onEdit={setEditing} onDelete={setDeleting} />
      )}

      {isTeacher && editing && (
        <CourseFormModal
          course={editing.courseId ? editing : null}
          departments={departments}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {isTeacher && deleting && (
        <ConfirmDialog
          title="Delete course?"
          message={`“${deleting.courseCode} — ${deleting.title}” will be permanently removed. This cannot be undone.`}
          busy={busyDelete}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
