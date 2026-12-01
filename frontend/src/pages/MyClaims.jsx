import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import Empty from '../components/Empty';
import RowSkeleton from '../components/RowSkeleton';

const MESSAGES = {
  pending: 'Waiting for the donor to respond.',
  approved: 'Approved. Go to the address and collect the food before it expires.',
  rejected: 'Not selected. The donor chose another receiver, or the food expired.',
  collected: 'Collected. Thank you for rescuing food.',
};

const TONE = { pending: 'soon', approved: 'fresh', collected: 'done', rejected: 'done' };

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/claims/mine/')
      .then(({ data }) => {
        if (active) setClaims(data);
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
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>My requests</h2>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <RowSkeleton />}

      {!loading && claims.length === 0 && (
        <Empty
          title="You have not requested any food yet"
          action={<Link to="/find" className="btn">Find food near you</Link>}
        >
          Requests you send appear here, with their status.
        </Empty>
      )}

      {claims.length > 0 && (
        <div className="item-list">
          {claims.map((claim) => (
            <article className={`item ${TONE[claim.status]}`} key={claim.id}>
              <div className="item-main">
                <h3>{claim.listing_title}</h3>
                <p className="muted small">{claim.listing_address}</p>
                <p className="small">{MESSAGES[claim.status]}</p>
              </div>
              <div className="item-side">
                <span className={`badge ${claim.status}`}>{claim.status}</span>
                <span className="muted small">
                  {new Date(claim.claimed_at).toLocaleString()}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}