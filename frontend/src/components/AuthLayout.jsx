import Crest from './Crest';
import { APP_EDITION } from '../config';

/** Split-screen layout used by the Sign in and Register pages. */
export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-aside-inner">
          <div className="brand brand-lg">
            <Crest size={52} />
            <div>
              <div className="brand-name">Campus Portal</div>
              <div className="brand-sub">{APP_EDITION}</div>
            </div>
          </div>
          <h1 className="auth-headline">Academic records,<br />managed with care.</h1>
          <p className="auth-lede">
            A single place for course catalogues and departments. Teachers maintain the records;
            students always see the latest, authoritative information.
          </p>
          <ul className="auth-points">
            <li><span>✓</span> Secure sign-in with JWT tokens</li>
            <li><span>✓</span> Role-based access for Students and Teachers</li>
            <li><span>✓</span> Passwords stored only as salted hashes</li>
          </ul>
        </div>
        <div className="auth-aside-foot">ASP.NET Core Web API · Entity Framework Core · SQL Server · React</div>
      </aside>
      <section className="auth-main">
        <div className="auth-card">{children}</div>
      </section>
    </div>
  );
}
