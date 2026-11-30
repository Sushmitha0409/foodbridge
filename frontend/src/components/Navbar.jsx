import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HOME_BY_ROLE = {
  donor: '/donor',
  receiver: '/find',
  admin: '/dashboard',
};

export default function Home() {
  const { user } = useAuth();
  return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
}