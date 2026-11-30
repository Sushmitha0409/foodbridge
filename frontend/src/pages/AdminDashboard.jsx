import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import StatBars from '../components/StatBars';

const FILTERS = [
  { label: 'Waiting for verification', value: 'false' },
  { label: 'Verified', value: 'true' },
  { label: 'All', value: 'all' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [receivers, setReceivers] = useState([]);
  const [filter, setFilter] = useState('false');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const params = filter === 'all' ? {} : { verified: filter };

    Promise.all([
      api.get('/admin/stats/'),
      api.get('/admin/receivers/', { params }),
    ])
      .then(([statsResponse, receiversResponse]) => {
        if (active) {
          setStats(statsResponse.data);
          setReceivers(receiversResponse.data);
          setError('');
        }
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
  }, [filter, refresh]);

  async function toggleVerified(receiver) {
    const action = receiver.is_verified ? 'unverify' : 'verify';
    setBusyId(receiver.id);
    setError('');
    try {
      await api.post(`/admin/receivers/${receiver.id}/${action}/`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
      setRefresh((n) => n + 1);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Admin dashboard</h2>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      {stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{stats.total_listings}</div>
              <div className="muted">Total listings</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.available_now}</div>
              <div className="muted">Available now</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.total_quantity_collected}</div>
              <div className="muted">Quantity rescued</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.active_donors}</div>
              <div className="muted">Active donors</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.verified_receivers}</div>
              <div className="muted">Verified receivers</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.pending_receiver_verifications}</div>
              <div className="muted">Awaiting verification</div>
            </div>
          </div>

          <div className="two-col">
            <StatBars title="Listings by status" data={stats.listings_by_status} />
            <StatBars title="Requests by status" data={stats.claims_by_status} />
          </div>
        </>
      )}

      <div className="card">
        <h3>Receivers</h3>
        <div className="toolbar">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              className={`chip ${filter === item.value ? 'active' : ''}`}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {receivers.length === 0 && !loading && (
          <p className="muted">No receivers in this list.</p>
        )}

        {receivers.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>FSSAI number</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {receivers.map((receiver) => (
                  <tr key={receiver.id}>
                    <td>{receiver.organization_name || '—'}</td>
                    <td>{receiver.username}</td>
                    <td>{receiver.email}</td>
                    <td>{receiver.fssai_number || '—'}</td>
                    <td>
                      <span className={`badge ${receiver.is_verified ? 'approved' : 'pending'}`}>
                        {receiver.is_verified ? 'verified' : 'waiting'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={receiver.is_verified ? 'danger' : ''}
                        disabled={busyId === receiver.id}
                        onClick={() => toggleVerified(receiver)}
                      >
                        {receiver.is_verified ? 'Remove verification' : 'Verify'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}