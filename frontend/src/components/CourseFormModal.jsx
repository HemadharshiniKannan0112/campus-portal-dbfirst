import { useState } from 'react';
import Modal from './Modal';
import Alert from './Alert';

const empty = {
  courseCode: '', title: '', description: '', credits: 3, capacity: 60,
  instructorName: '', startDate: '', departmentId: ''
};

export function validateCourse(form) {
  const errors = {};
  if (!form.courseCode?.trim()) errors.courseCode = 'Course code is required.';
  else if (!/^[A-Za-z0-9-]{3,20}$/.test(form.courseCode.trim())) errors.courseCode = 'Use 3–20 letters, digits or hyphens.';
  if (!form.title?.trim() || form.title.trim().length < 3) errors.title = 'Title must be at least 3 characters.';
  if (!form.instructorName?.trim()) errors.instructorName = 'Instructor name is required.';
  const credits = Number(form.credits);
  if (!Number.isInteger(credits) || credits < 1 || credits > 10) errors.credits = 'Credits must be 1–10.';
  const capacity = Number(form.capacity);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) errors.capacity = 'Capacity must be 1–500.';
  if (!form.startDate) errors.startDate = 'Start date is required.';
  if (!form.departmentId) errors.departmentId = 'Select a department.';
  return errors;
}

/** Create / edit form used by Teachers. */
export default function CourseFormModal({ course, departments, onSave, onClose }) {
  const isEdit = !!course;
  const [form, setForm] = useState(() => (course ? {
    courseCode: course.courseCode, title: course.title, description: course.description || '',
    credits: course.credits, capacity: course.capacity, instructorName: course.instructorName,
    startDate: course.startDate, departmentId: String(course.departmentId)
  } : empty));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = validateCourse(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    setServerError('');
    try {
      await onSave(form);
    } catch (err) {
      setServerError(err.userMessage || 'Could not save the course.');
      setSaving(false);
    }
  };

  const field = (name, label, input, hint) => (
    <div className={`field ${errors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {input}
      {errors[name] ? <span className="field-error">{errors[name]}</span> : hint && <span className="field-hint">{hint}</span>}
    </div>
  );

  return (
    <Modal
      title={isEdit ? `Edit ${course.courseCode}` : 'Add a new course'}
      subtitle={isEdit ? 'Update the course record and save your changes.' : 'Create a course record visible to all students and teachers.'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button id="save-course-button" type="submit" form="course-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create course'}
          </button>
        </>
      }
    >
      <form id="course-form" onSubmit={submit} noValidate>
        <Alert id="course-form-error">{serverError}</Alert>
        <div className="grid-2">
          {field('courseCode', 'Course code', <input id="courseCode" value={form.courseCode} onChange={set('courseCode')} placeholder="e.g. CSE330" maxLength={20} />)}
          {field('departmentId', 'Department',
            <select id="departmentId" value={form.departmentId} onChange={set('departmentId')}>
              <option value="">Select department…</option>
              {departments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.code} — {d.name}</option>)}
            </select>)}
        </div>
        {field('title', 'Course title', <input id="title" value={form.title} onChange={set('title')} placeholder="e.g. Cloud Computing" maxLength={150} />)}
        {field('description', 'Description', <textarea id="description" rows={3} value={form.description} onChange={set('description')} maxLength={1000} placeholder="Short summary of the syllabus" />, 'Optional · up to 1000 characters')}
        <div className="grid-2">
          {field('instructorName', 'Instructor', <input id="instructorName" value={form.instructorName} onChange={set('instructorName')} placeholder="e.g. Dr. Meera Raman" maxLength={100} />)}
          {field('startDate', 'Start date', <input id="startDate" type="date" value={form.startDate} onChange={set('startDate')} />)}
        </div>
        <div className="grid-2">
          {field('credits', 'Credits', <input id="credits" type="number" min={1} max={10} value={form.credits} onChange={set('credits')} />)}
          {field('capacity', 'Capacity (seats)', <input id="capacity" type="number" min={1} max={500} value={form.capacity} onChange={set('capacity')} />)}
        </div>
      </form>
    </Modal>
  );
}
