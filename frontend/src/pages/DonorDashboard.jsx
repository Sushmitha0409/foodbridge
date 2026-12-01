import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import Empty from '../components/Empty';
import ListingRow from '../components/ListingRow';
import RowSkeleton from '../components/RowSkeleton';

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'available', label: 'Available', test: (l) => l.status === 'available' },
  { id: 'claimed', label: 'Claimed', test: (l) => l.status === 'claimed' },
  {
    id: 'closed',
    label: 'Closed',
    test: (l) => ['collected', 'expired', 'cancelled'].includes(l.status),
  },
];

export default function DonorDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [filter, setFilter] = useState('all');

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

  const counts = Object.fromEntries(FILTERS.map((f) => [f.id, listings.filter(f.test).length]));
  const visible = listings.filter(FILTERS.find((f) => f.id === filter).test);

  return (
    <div>
      <div className="page-header">
        <h2>My listings</h2>
        <Link to="/donor/new" className="btn">Post food</Link>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <RowSkeleton />}

      {!loading && listings.length === 0 && (
        <Empty
          title="You have not posted any food yet"
          action={<Link to="/donor/new" className="btn">Post your first listing</Link>}
        >
          Add what is left over and where it can be collected. Verified NGOs nearby will see it
          straight away.
        </Empty>
      )}

      {!loading && listings.length > 0 && (
        <>
          <div className="toolbar">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`chip ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label} ({counts[f.id]})
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <Empty title="Nothing in this view" />
          ) : (
            <div className="item-list">
              {visible.map((item) => (
                <ListingRow key={item.id} item={item}>
                  {item.status === 'available' && (
                    <button className="danger small" onClick={() => handleCancel(item.id)}>
                      Cancel listing
                    </button>
                  )}
                </ListingRow>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}