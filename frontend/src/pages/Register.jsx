import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'donor',
    phone: '',
    organization_name: '',
    fssai_number: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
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
    <div className="card form">
      <h2>Create an account</h2>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>I am a</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="donor">Donor (restaurant, hall, household)</option>
          <option value="receiver">Receiver (NGO or individual)</option>
        </select>

        <label>Username</label>
        <input name="username" value={form.username} onChange={handleChange} required />

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required />

        <label>Password (at least 8 characters)</label>
        <input
          name="password"
          type="password"
          minLength={8}
          value={form.password}
          onChange={handleChange}
          required
        />

        <label>Phone</label>
        <input name="phone" value={form.phone} onChange={handleChange} />

        <label>Organization name (optional)</label>
        <input name="organization_name" value={form.organization_name} onChange={handleChange} />

        {form.role === 'receiver' && (
          <>
            <label>FSSAI registration number (NGOs)</label>
            <input name="fssai_number" value={form.fssai_number} onChange={handleChange} />
            <p className="muted">An admin must verify receivers before they can claim food.</p>
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>

      <p className="muted">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}