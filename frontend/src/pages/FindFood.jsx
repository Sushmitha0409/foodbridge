import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import Empty from '../components/Empty';
import FoodMap from '../components/FoodMap';
import ListingRow from '../components/ListingRow';
import RowSkeleton from '../components/RowSkeleton';
import { useAuth } from '../context/AuthContext';

const DEMO_CENTER = { lat: 17.4435, lng: 78.3772 };
const RADIUS_OPTIONS = [2, 5, 10, 25];

export default function FindFood() {
  const { user, refreshUser } = useAuth();

  const [position, setPosition] = useState(DEMO_CENTER);
  const [note, setNote] = useState('Showing HITEC City, Hyderabad (demo location).');
  const [radius, setRadius] = useState(5);
  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [claims, setClaims] = useState({});

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    api
      .get('/claims/mine/')
      .then(({ data }) => {
        const lookup = {};
        data.forEach((claim) => {
          lookup[claim.listing] = claim.status;
        });
        setClaims(lookup);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/listings/nearby/', {
        params: {
          lat: position.lat.toFixed(6),
          lng: position.lng.toFixed(6),
          radius,
        },
      })
      .then(({ data }) => {
        if (active) {
          setListings(data);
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
  }, [position, radius]);

  function locateMe() {
    if (!navigator.geolocation) {
      setNote('Your browser does not support location. Click the map instead.');
      return;
    }
    setNote('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setNote('Using your current location.');
      },
      () => setNote('Could not get your location. Click the map to set it.')
    );
  }

  function useDemoLocation() {
    setPosition(DEMO_CENTER);
    setNote('Showing HITEC City, Hyderabad (demo location).');
  }

  function handlePick(lat, lng) {
    setPosition({ lat, lng });
    setNote('Location set from the map.');
  }

  async function handleClaim(item) {
    setError('');
    setMessage('');
    try {
      await api.post('/claims/', { listing: item.id });
      setClaims((previous) => ({ ...previous, [item.id]: 'pending' }));
      setMessage(`Request sent for "${item.title}". The donor will approve or reject it.`);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const firstLoad = loading && listings.length === 0;
  const nextRadius = RADIUS_OPTIONS.find((km) => km > radius);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Food near you</h2>
          <p className="muted small" style={{ margin: 0 }}>
            {note} Click the map to move your location.
          </p>
        </div>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          {RADIUS_OPTIONS.map((km) => (
            <button
              key={km}
              className={`chip ${radius === km ? 'active' : ''}`}
              onClick={() => setRadius(km)}
            >
              {km} km
            </button>
          ))}
          <button className="secondary small" onClick={locateMe}>My location</button>
          <button className="secondary small" onClick={useDemoLocation}>HITEC City demo</button>
        </div>
      </div>

      {!user.is_verified && (
        <div className="error">
          Your account is not verified yet. You can browse food, but you can request it only after
          an admin verifies you.
        </div>
      )}

      <div className="find">
        <div className="find-map">
          <FoodMap
            position={position}
            radiusKm={radius}
            listings={listings}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onPick={handlePick}
          />
        </div>

        <div className="find-list">
          {message && <div className="success">{message}</div>}
          {error && <div className="error">{error}</div>}

          {firstLoad && <RowSkeleton />}

          {!loading && listings.length === 0 && (
            <Empty
              title={`No food within ${radius} km right now`}
              action={
                nextRadius ? (
                  <button onClick={() => setRadius(nextRadius)}>
                    Search within {nextRadius} km
                  </button>
                ) : null
              }
            >
              Food is posted through the day. Widen the search, or click the map to look somewhere
              else.
            </Empty>
          )}

          {listings.length > 0 && (
            <>
              <p className="list-meta">
                {listings.length} {listings.length === 1 ? 'listing' : 'listings'} within {radius} km,
                nearest first
              </p>
              <div className="item-list">
                {listings.map((item) => (
                  <ListingRow
                    key={item.id}
                    item={item}
                    selected={item.id === selectedId}
                    showDonor
                  >
                    <button className="secondary small" onClick={() => setSelectedId(item.id)}>
                      Show on map
                    </button>
                    {claims[item.id] ? (
                      <span className={`badge ${claims[item.id]}`}>
                        Your request: {claims[item.id]}
                      </span>
                    ) : (
                      <button
                        className="small"
                        onClick={() => handleClaim(item)}
                        disabled={!user.is_verified}
                      >
                        {user.is_verified ? 'Request this food' : 'Verification needed'}
                      </button>
                    )}
                  </ListingRow>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}