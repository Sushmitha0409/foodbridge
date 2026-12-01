import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: params.get('role') === 'receiver' ? 'receiver' : 'donor',
    phone: '',
    organization_name: '',
    fssai_number: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function chooseRole(role) {
    setForm({ ...form, role });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-aside">
        <Logo size={44} primary="#ffffff" accent="#e59e1f" />
        <div>
          <h2>Join FoodBridge.</h2>
          <p>
            Donors post surplus food. Receivers find it on a map and collect it. An admin verifies
            every receiver before they can request food.
          </p>
        </div>
      </aside>

      <div className="auth-main">
        <form className="form" onSubmit={handleSubmit}>
          <h2>Create an account</h2>
          {error && <div className="error">{error}</div>}

          <div className="segmented" role="group" aria-label="Account type">
            <button
              type="button"
              className={form.role === 'donor' ? 'on' : ''}
              onClick={() => chooseRole('donor')}
            >
              I have food to give
            </button>
            <button
              type="button"
              className={form.role === 'receiver' ? 'on' : ''}
              onClick={() => chooseRole('receiver')}
            >
              I collect food
            </button>
          </div>

          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="password">Password (at least 8 characters)</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" value={form.phone} onChange={handleChange} />

          <label htmlFor="organization_name">Organization name (optional)</label>
          <input
            id="organization_name"
            name="organization_name"
            value={form.organization_name}
            onChange={handleChange}
          />

          {form.role === 'receiver' && (
            <>
              <label htmlFor="fssai_number">FSSAI registration number</label>
              <input
                id="fssai_number"
                name="fssai_number"
                value={form.fssai_number}
                onChange={handleChange}
              />
              <p className="muted small">
                An admin checks this number before your account can request food.
              </p>
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>

          <p className="muted small" style={{ marginTop: 16 }}>
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}