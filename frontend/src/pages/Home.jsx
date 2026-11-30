import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  if (user.role === 'donor') return <Navigate to="/donor" replace />;
  if (user.role === 'receiver') return <Navigate to="/find" replace />;

  return (
    <div className="card">
      <h2>Welcome, {user.username}!</h2>
      <p>
        You are logged in as an <strong>admin</strong>. The admin dashboard arrives in Stage F5.
      </p>
    </div>
  );
}