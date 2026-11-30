import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';

const MESSAGES = {
  pending: 'Waiting for the donor to respond.',
  approved: 'Approved! Go to the address above and collect the food before it expires.',
  rejected: 'Not selected. The donor chose another receiver, or the food expired.',
  collected: 'Collected. Thank you for rescuing food!',
};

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
      {loading && <p className="muted">Loading...</p>}
      {!loading && claims.length === 0 && (
        <div className="card">
          <p>You have not requested any food yet. Use Find food to get started.</p>
        </div>
      )}

      {claims.map((claim) => (
        <div className="card" key={claim.id}>
          <div className="listing-top">
            <h3>{claim.listing_title}</h3>
            <span className={`badge ${claim.status}`}>{claim.status}</span>
          </div>
          <p className="muted">📍 {claim.listing_address}</p>
          <p className="muted">Requested on {new Date(claim.claimed_at).toLocaleString()}</p>
          <p>{MESSAGES[claim.status]}</p>
        </div>
      ))}
    </div>
  );
}