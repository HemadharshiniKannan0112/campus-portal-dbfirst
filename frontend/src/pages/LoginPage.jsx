import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Sign in failed. Please try again.'));
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="auth-title">Sign in</h2>
      <p className="muted">Welcome back. Use the email you registered with.</p>

      {location.state?.loggedOut && <Alert type="info" id="logout-message">You have been signed out successfully.</Alert>}
      {location.state?.registered && <Alert type="success">Account created. Please sign in.</Alert>}
      <Alert id="login-error">{error}</Alert>

      <form onSubmit={submit} noValidate className="stack">
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@campus.edu" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        <button id="login-button" type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="auth-switch">
        New to Campus Portal? <Link id="register-link" to="/register">Create an account</Link>
      </p>

      <div className="demo-box">
        <div className="demo-title">Demo accounts</div>
        <div><strong>Teacher:</strong> teacher@campus.edu · Teacher@123</div>
        <div><strong>Student:</strong> student@campus.edu · Student@123</div>
      </div>
    </AuthLayout>
  );
}
