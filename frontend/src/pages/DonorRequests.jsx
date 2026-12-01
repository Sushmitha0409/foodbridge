import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import Empty from '../components/Empty';
import RowSkeleton from '../components/RowSkeleton';

const ORDER = { pending: 0, approved: 1, collected: 2, rejected: 3 };
const TONE = { pending: 'soon', approved: 'fresh', collected: 'done', rejected: 'done' };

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

  const waiting = claims.filter((claim) => claim.status === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Requests for my food</h2>
          {waiting > 0 && (
            <p className="muted small" style={{ margin: 0 }}>
              {waiting} {waiting === 1 ? 'request is' : 'requests are'} waiting for your decision.
            </p>
          )}
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <RowSkeleton />}

      {!loading && claims.length === 0 && (
        <Empty
          title="No requests yet"
          action={<Link to="/donor" className="btn secondary">View my listings</Link>}
        >
          When a verified NGO asks for your food, the request appears here.
        </Empty>
      )}

      {claims.length > 0 && (
        <div className="item-list">
          {claims.map((claim) => (
            <article className={`item ${TONE[claim.status]}`} key={claim.id}>
              <div className="item-main">
                <h3>{claim.listing_title}</h3>
                <p className="muted small">
                  Requested by {claim.organization_name || claim.receiver_name}
                </p>
                <p className="muted small">{new Date(claim.claimed_at).toLocaleString()}</p>
              </div>

              <div className="item-side">
                <span className={`badge ${claim.status}`}>{claim.status}</span>
                <div className="item-actions">
                  {claim.status === 'pending' && (
                    <>
                      <button
                        className="small"
                        disabled={busyId === claim.id}
                        onClick={() => act(claim, 'approve')}
                      >
                        Approve
                      </button>
                      <button
                        className="danger small"
                        disabled={busyId === claim.id}
                        onClick={() => act(claim, 'reject')}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {claim.status === 'approved' && (
                    <button
                      className="small"
                      disabled={busyId === claim.id}
                      onClick={() => act(claim, 'collect')}
                    >
                      Mark as collected
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}