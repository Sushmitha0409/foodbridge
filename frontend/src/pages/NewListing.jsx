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

function Field({ id, label, children }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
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
    <div>
      <div className="page-header">
        <h2>Post surplus food</h2>
      </div>

      <div className="post-grid">
        <form className="panel" onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}

          <fieldset className="group">
            <legend>What is the food?</legend>
            <Field id="title" label="Title">
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Veg biryani"
                required
              />
            </Field>
            <Field id="category" label="Category">
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <div className="row">
              <Field id="quantity" label="Quantity">
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </Field>
              <Field id="unit" label="Unit">
                <select id="unit" name="unit" value={form.unit} onChange={handleChange}>
                  {UNITS.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field id="description" label="Notes (optional)">
              <textarea
                id="description"
                name="description"
                rows="2"
                value={form.description}
                onChange={handleChange}
              />
            </Field>
          </fieldset>

          <fieldset className="group">
            <legend>Where can it be collected?</legend>
            <Field id="address" label="Pickup address">
              <input
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Madhapur, Hyderabad"
                required
              />
            </Field>
            <div className="row">
              <Field id="latitude" label="Latitude">
                <input id="latitude" name="latitude" value={form.latitude} onChange={handleChange} required />
              </Field>
              <Field id="longitude" label="Longitude">
                <input id="longitude" name="longitude" value={form.longitude} onChange={handleChange} required />
              </Field>
            </div>
            <button
              type="button"
              className="secondary small"
              style={{ marginTop: 12 }}
              onClick={fillMyLocation}
            >
              Use my current location
            </button>
          </fieldset>

          <fieldset className="group">
            <legend>When can it be collected?</legend>
            <div className="row">
              <Field id="available_from" label="Available from">
                <input
                  id="available_from"
                  name="available_from"
                  type="datetime-local"
                  value={form.available_from}
                  onChange={handleChange}
                  required
                />
              </Field>
              <Field id="expires_at" label="Collect before">
                <input
                  id="expires_at"
                  name="expires_at"
                  type="datetime-local"
                  value={form.expires_at}
                  onChange={handleChange}
                  required
                />
              </Field>
            </div>
          </fieldset>

          <button type="submit" disabled={loading}>
            {loading ? 'Posting...' : 'Post food'}
          </button>
        </form>

        <aside className="panel tips">
          <h3>Before you post</h3>
          <ul>
            <li>Only post food that is fresh, covered and safe to eat.</li>
            <li>
              Set "Collect before" to the time the food stops being safe, not the time you close.
            </li>
            <li>
              Use the location button while you are at the pickup place, so NGOs see the right
              distance.
            </li>
            <li>You can cancel a listing from My listings until it is claimed.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}