import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';

const ORDER = { pending: 0, approved: 1, collected: 2, rejected: 3 };

export default function DonorRequests() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get('/claims/incoming/')
      .then(({ data }) => {
        if (active) {
          setClaims([...data].sort((a, b) => ORDER[a.status] - ORDER[b.status]));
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
  }, [refresh]);

  async function act(claim, action) {
    if (
      action === 'approve' &&
      !window.confirm('Approve this request? Other requests for the same food will be rejected.')
    ) {
      return;
    }
    setError('');
    setBusyId(claim.id);
    try {
      await api.post(`/claims/${claim.id}/${action}/`);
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
        <h2>Requests for my food</h2>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && claims.length === 0 && (
        <div className="card">
          <p>No one has requested your food yet.</p>
        </div>
      )}

      {claims.map((claim) => (
        <div className="card" key={claim.id}>
          <div className="listing-top">
            <div>
              <h3>{claim.listing_title}</h3>
              <p className="muted">
                Requested by <strong>{claim.organization_name || claim.receiver_name}</strong>
              </p>
            </div>
            <span className={`badge ${claim.status}`}>{claim.status}</span>
          </div>
          <p className="muted">{new Date(claim.claimed_at).toLocaleString()}</p>

          <div className="actions">
            {claim.status === 'pending' && (
              <>
                <button disabled={busyId === claim.id} onClick={() => act(claim, 'approve')}>
                  Approve
                </button>
                <button
                  className="danger"
                  disabled={busyId === claim.id}
                  onClick={() => act(claim, 'reject')}
                >
                  Reject
                </button>
              </>
            )}
            {claim.status === 'approved' && (
              <button disabled={busyId === claim.id} onClick={() => act(claim, 'collect')}>
                Mark as collected
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}