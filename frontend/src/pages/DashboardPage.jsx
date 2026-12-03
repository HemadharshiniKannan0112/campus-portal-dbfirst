import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import departmentService from '../services/departmentService';
import StatCard from '../components/StatCard';
import RoleBadge from '../components/RoleBadge';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';
import { formatDate } from '../utils/format';

export default function DashboardPage() {
  const { user, isTeacher } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    departmentService.getStats()
      .then(setStats)
      .catch((err) => setError(getErrorMessage(err, 'Could not load the dashboard.')));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const maxCount = Math.max(1, ...(stats?.departments || []).map((d) => d.courseCount));

  return (
    <>
      <section className="page-hero">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 id="welcome-heading">{greeting}, {user.fullName}</h1>
          <p className="muted">
            {isTeacher
              ? 'You can create, update and remove course records across all departments.'
              : 'You have read-only access to the course catalogue and departments.'}
          </p>
        </div>
        <RoleBadge role={user.designation} />
      </section>

      <Alert>{error}</Alert>
      {!stats && !error && <Spinner label="Loading dashboard…" />}

      {stats && (
        <>
          <div className="stat-grid">
            <StatCard label="Courses offered" value={stats.totalCourses} hint="Across all departments" />
            <StatCard label="Departments" value={stats.totalDepartments} hint="Academic units" accent="gold" />
            <StatCard label="Total seats" value={stats.totalCapacity.toLocaleString()} hint="Combined capacity" accent="green" />
            <StatCard label="Registered users" value={stats.totalTeachers + stats.totalStudents}
                      hint={`${stats.totalTeachers} teachers · ${stats.totalStudents} students`} accent="slate" />
          </div>

          <div className="two-col">
            <section className="panel">
              <div className="panel-head">
                <h2>Courses by department</h2>
                <Link to="/departments" className="link">View all</Link>
              </div>
              <ul className="bar-list">
                {stats.departments.map((d) => (
                  <li key={d.departmentId}>
                    <div className="bar-label"><span>{d.name}</span><span className="muted">{d.courseCount}</span></div>
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${(d.courseCount / maxCount) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2>Upcoming courses</h2>
                <Link to="/courses" className="link">Open catalogue</Link>
              </div>
              {stats.upcomingCourses.length === 0 ? (
                <p className="muted">No upcoming courses scheduled.</p>
              ) : (
                <ul className="upcoming-list">
                  {stats.upcomingCourses.map((c) => (
                    <li key={c.courseId}>
                      <span className="code-chip">{c.courseCode}</span>
                      <div className="upcoming-main">
                        <div className="cell-title">{c.title}</div>
                        <div className="cell-sub">{c.instructorName} · {c.departmentName}</div>
                      </div>
                      <span className="date-pill">{formatDate(c.startDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
