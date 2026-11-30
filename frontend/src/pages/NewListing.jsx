import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/client';

const CATEGORIES = ['Cooked food', 'Packaged food', 'Fruits and vegetables', 'Bakery', 'Other'];
const UNITS = ['plates', 'kg', 'packets', 'pieces', 'litres'];

function toLocalInput(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

export default function NewListing() {
  const navigate = useNavigate();

  const [form, setForm] = useState(() => {
    const now = new Date();
    const later = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    return {
      title: '',
      description: '',
      category: CATEGORIES[0],
      quantity: 1,
      unit: UNITS[0],
      address: '',
      latitude: '17.385044',
      longitude: '78.486671',
      available_from: toLocalInput(now),
      expires_at: toLocalInput(later),
    };
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function fillMyLocation() {
    if (!navigator.geolocation) {
      setError('Your browser does not support location.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setError('');
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
      },
      () => setError('Could not get your location. Type the latitude and longitude instead.')
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/listings/', { ...form, quantity: Number(form.quantity) });
      navigate('/donor');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card form">
      <h2>Post surplus food</h2>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} placeholder="Veg biryani" required />

        <label>Category</label>
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <div className="row">
          <div>
            <label>Quantity</label>
            <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} required />
          </div>
          <div>
            <label>Unit</label>
            <select name="unit" value={form.unit} onChange={handleChange}>
              {UNITS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        <label>Description (optional)</label>
        <textarea name="description" rows="2" value={form.description} onChange={handleChange} />

        <label>Pickup address</label>
        <input name="address" value={form.address} onChange={handleChange} placeholder="Madhapur, Hyderabad" required />

        <div className="row">
          <div>
            <label>Latitude</label>
            <input name="latitude" value={form.latitude} onChange={handleChange} required />
          </div>
          <div>
            <label>Longitude</label>
            <input name="longitude" value={form.longitude} onChange={handleChange} required />
          </div>
        </div>
        <button type="button" className="secondary" onClick={fillMyLocation}>
          📍 Use my current location
        </button>

        <label>Available from</label>
        <input name="available_from" type="datetime-local" value={form.available_from} onChange={handleChange} required />

        <label>Pickup before (food safe until)</label>
        <input name="expires_at" type="datetime-local" value={form.expires_at} onChange={handleChange} required />

        <button type="submit" disabled={loading}>
          {loading ? 'Posting...' : 'Post food'}
        </button>
      </form>
    </div>
  );
}