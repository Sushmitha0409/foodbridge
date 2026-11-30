import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🍲 FoodBridge</Link>
      <div className="nav-links">
        {user ? (
          <>
            {user.role === 'donor' && (
              <>
                <Link to="/donor">My listings</Link>
                <Link to="/donor/requests">Requests</Link>
                <Link to="/donor/new">Post food</Link>
              </>
            )}
            {user.role === 'receiver' && (
              <>
                <Link to="/find">Find food</Link>
                <Link to="/claims">My requests</Link>
              </>
            )}
            <span>{user.username} ({user.role})</span>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}