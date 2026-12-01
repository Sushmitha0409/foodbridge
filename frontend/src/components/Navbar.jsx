import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

const LINKS = {
  donor: [
    { to: '/donor', label: 'My listings' },
    { to: '/donor/requests', label: 'Requests' },
    { to: '/donor/new', label: 'Post food' },
  ],
  receiver: [
    { to: '/find', label: 'Find food' },
    { to: '/claims', label: 'My requests' },
  ],
  admin: [{ to: '/dashboard', label: 'Dashboard' }],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <Logo />
          FoodBridge
        </Link>

        <nav className="nav-links" aria-label="Main">
          {user ? (
            <>
              {(LINKS[user.role] || []).map((link) => (
                <NavLink key={link.to} to={link.to} end>
                  {link.label}
                </NavLink>
              ))}
              <span className="nav-user">{user.username}</span>
              <button className="secondary small" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn small">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}