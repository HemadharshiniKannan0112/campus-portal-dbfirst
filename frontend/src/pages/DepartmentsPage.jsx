import { useEffect, useState } from 'react';
import departmentService from '../services/departmentService';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    departmentService.getAll()
      .then(setDepartments)
      .catch((err) => setError(getErrorMessage(err, 'Could not load departments.')));
  }, []);

  return (
    <>
      <section className="page-hero">
        <div>
          <p className="eyebrow">Organisation</p>
          <h1>Departments</h1>
          <p className="muted">Academic departments and the courses each one offers.</p>
        </div>
      </section>
      <Alert>{error}</Alert>
      {!departments && !error && <Spinner label="Loading departments…" />}
      {departments && (
        <div className="dept-grid">
          {departments.map((d) => (
            <article key={d.departmentId} className="dept-card">
              <div className="dept-card-head">
                <span className="dept-code">{d.code}</span>
                <h3>{d.name}</h3>
              </div>
              <p className="muted">{d.description}</p>
              <div className="dept-metrics">
                <div><strong>{d.courseCount}</strong><span>Courses</span></div>
                <div><strong>{d.totalCredits}</strong><span>Credits</span></div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
