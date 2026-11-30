import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';

export default function DonorDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get('/listings/mine/')
      .then(({ data }) => {
        if (active) setListings(data);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  async function handleCancel(id) {
    if (!window.confirm('Cancel this listing?')) return;
    try {
      await api.delete(`/listings/${id}/`);
      setRefresh((n) => n + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>My listings</h2>
        <Link to="/donor/new" className="link-button">+ Post food</Link>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && listings.length === 0 && (
        <div className="card">
          <p>You have not posted any food yet.</p>
        </div>
      )}

      {listings.map((item) => (
        <div className="card" key={item.id}>
          <div className="listing-top">
            <div>
              <h3>{item.title}</h3>
              <span className={`badge ${item.status}`}>{item.status}</span>
            </div>
            {item.status === 'available' && (
              <button className="danger" onClick={() => handleCancel(item.id)}>
                Cancel
              </button>
            )}
          </div>
          <p>
            {item.quantity} {item.unit} · {item.category}
          </p>
          <p className="muted">📍 {item.address}</p>
          <p className="muted">
            Available until {new Date(item.expires_at).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}