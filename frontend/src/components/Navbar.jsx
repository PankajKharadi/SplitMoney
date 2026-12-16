import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logoutSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutSession();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="brand">
        <span className="brand-badge">S</span>
        <span>SplitMoney</span>
      </Link>

      <div className="nav-links">
        <Link
          to="/dashboard"
          className={location.pathname === '/dashboard' ? 'active' : ''}
        >
          Dashboard
        </Link>
        <Link to="/groups">Groups</Link>
        <Link to="/friends">Friends</Link>
        {user && (
          <button className="btn btn-outline" onClick={handleLogout}>
            Logout ({user.fullName?.split(' ')[0]})
          </button>
        )}
      </div>
    </nav>
  );
}