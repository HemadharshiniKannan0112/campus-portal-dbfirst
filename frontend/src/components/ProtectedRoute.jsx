import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

/** Only signed-in users can see the pages inside. Optionally restrict to a role. */
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.designation !== role) return <Navigate to="/dashboard" replace />;

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page">
        <Outlet />
      </main>
      <footer className="footer">
        © {new Date().getFullYear()} Campus Portal · ASP.NET Core Web API · Entity Framework Core · React
      </footer>
    </div>
  );
}
