import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Landing from './Landing';

const HOME_BY_ROLE = {
  donor: '/donor',
  receiver: '/find',
  admin: '/dashboard',
};

export default function Home() {
  const { user } = useAuth();

  if (!user) return <Landing />;
  return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
}