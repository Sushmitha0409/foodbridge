import { useAuth } from '../context/AuthContext';

const messages = {
  donor: 'You can post surplus food. The posting page arrives in Stage F2.',
  receiver: 'You can find food near you on a map. The map arrives in Stage F3.',
  admin: 'You can verify NGOs and view statistics. The dashboard arrives in Stage F5.',
};

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2>Welcome, {user.username}!</h2>
      <p>
        You are logged in as a <strong>{user.role}</strong>.
      </p>
      <p>{messages[user.role]}</p>
      {user.role === 'receiver' && !user.is_verified && (
        <div className="error">
          Your account is not verified yet, so you cannot claim food. An admin must verify it.
        </div>
      )}
    </div>
  );
}