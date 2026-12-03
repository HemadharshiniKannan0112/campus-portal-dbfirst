import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

const initial = { fullName: '', dateOfBirth: '', designation: 'Student', email: '', password: '', confirmPassword: '' };

export function validateRegistration(f) {
  const e = {};
  if (!f.fullName.trim() || f.fullName.trim().length < 2) e.fullName = 'Please enter your full name.';
  if (!f.dateOfBirth) e.dateOfBirth = 'Date of birth is required.';
  else if (new Date(f.dateOfBirth) >= new Date()) e.dateOfBirth = 'Date of birth must be in the past.';
  if (!['Student', 'Teacher'].includes(f.designation)) e.designation = 'Choose Student or Teacher.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password))
    e.password = 'At least 8 characters, with letters and numbers.';
  if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match.';
  return e;
}

export default function RegisterPage() {
  const { register, user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = validateRegistration(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError('');
    try {
      const { confirmPassword, ...payload } = form;
      payload.email = payload.email.trim();
      await register(payload);
      notify(`Welcome, ${payload.fullName.split(' ')[0]}! Your ${payload.designation.toLowerCase()} account is ready.`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'));
      setBusy(false);
    }
  };

  const err = (k) => errors[k] && <span className="field-error">{errors[k]}</span>;

  return (
    <AuthLayout>
      <h2 className="auth-title">Create your account</h2>
      <p className="muted">Register as a Student (read access) or a Teacher (full record management).</p>
      <Alert id="register-error">{error}</Alert>

      <form onSubmit={submit} noValidate className="stack">
        <fieldset className="designation-picker">
          <legend>Designation</legend>
          {['Student', 'Teacher'].map((d) => (
            <label key={d} className={`designation-option ${form.designation === d ? 'selected' : ''}`} htmlFor={`designation-${d.toLowerCase()}`}>
              <input id={`designation-${d.toLowerCase()}`} type="radio" name="designation" value={d}
                     checked={form.designation === d} onChange={set('designation')} />
              <span className="designation-name">{d}</span>
              <span className="designation-desc">{d === 'Student' ? 'View courses and departments' : 'Create, edit and delete records'}</span>
            </label>
          ))}
        </fieldset>

        <div className={`field ${errors.fullName ? 'has-error' : ''}`}>
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" value={form.fullName} onChange={set('fullName')} placeholder="e.g. Anita Desai" />
          {err('fullName')}
        </div>
        <div className="grid-2">
          <div className={`field ${errors.dateOfBirth ? 'has-error' : ''}`}>
            <label htmlFor="dateOfBirth">Date of birth</label>
            <input id="dateOfBirth" type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
            {err('dateOfBirth')}
          </div>
          <div className={`field ${errors.email ? 'has-error' : ''}`}>
            <label htmlFor="email">Email (used to sign in)</label>
            <input id="email" type="email" value={form.email} onChange={set('email')} placeholder="name@campus.edu" />
            {err('email')}
          </div>
        </div>
        <div className="grid-2">
          <div className={`field ${errors.password ? 'has-error' : ''}`}>
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />
            {err('password')}
          </div>
          <div className={`field ${errors.confirmPassword ? 'has-error' : ''}`}>
            <label htmlFor="confirmPassword">Confirm password</label>
            <input id="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} />
            {err('confirmPassword')}
          </div>
        </div>
        <button id="register-button" type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">Already registered? <Link id="login-link" to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}
