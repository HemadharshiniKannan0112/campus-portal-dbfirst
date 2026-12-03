import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_EDITION } from '../config';
import { initials } from '../utils/format';
import Crest from './Crest';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true, state: { loggedOut: true } });
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <Crest size={36} />
          <div>
            <div className="brand-name">Campus Portal</div>
            <div className="brand-sub">{APP_EDITION}</div>
          </div>
        </div>

        <nav className="nav-links" aria-label="Main">
          <NavLink id="nav-dashboard" to="/dashboard">Dashboard</NavLink>
          <NavLink id="nav-courses" to="/courses">Courses</NavLink>
          <NavLink id="nav-departments" to="/departments">Departments</NavLink>
        </nav>

        <div className="user-area">
          <div className="avatar" aria-hidden="true">{initials(user?.fullName)}</div>
          <div className="user-meta">
            <span id="user-name" className="user-name">{user?.fullName}</span>
            <span className="user-role-text">{user?.designation}</span>
          </div>
          <button id="logout-button" type="button" className="btn btn-ghost-light" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
