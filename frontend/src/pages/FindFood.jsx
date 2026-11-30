import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import FoodMap from '../components/FoodMap';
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

  // Get the latest profile (the admin may have verified this NGO)
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Load my requests as { listingId: status }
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

  // Load nearby food whenever the location or radius changes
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

  return (
    <div>
      <div className="page-header">
        <h2>Find food near you</h2>
      </div>

      {!user.is_verified && (
        <div className="error">
          Your account is not verified yet. You can browse food, but you cannot request it until
          an admin verifies you.
        </div>
      )}

      <div className="toolbar">
        <span>Radius:</span>
        {RADIUS_OPTIONS.map((km) => (
          <button
            key={km}
            className={`chip ${radius === km ? 'active' : ''}`}
            onClick={() => setRadius(km)}
          >
            {km} km
          </button>
        ))}
        <button className="secondary" onClick={locateMe}>📍 My location</button>
        <button className="secondary" onClick={useDemoLocation}>HITEC City (demo)</button>
      </div>
      <p className="muted">{note} Click anywhere on the map to move your location.</p>

      <FoodMap
        position={position}
        radiusKm={radius}
        listings={listings}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onPick={handlePick}
      />

      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Searching...</p>}

      {!loading && listings.length === 0 && (
        <div className="card">
          <p>No food within {radius} km. Try a bigger radius or move your location.</p>
        </div>
      )}

      {listings.map((item) => (
        <div
          className={`card ${item.id === selectedId ? 'selected' : ''}`}
          key={item.id}
        >
          <div className="listing-top">
            <div>
              <h3>{item.title}</h3>
              <span className="distance">{item.distance_km} km away</span>
            </div>
            <button className="secondary" onClick={() => setSelectedId(item.id)}>
              Show on map
            </button>
          </div>
          <p>
            {item.quantity} {item.unit} · {item.category} · from {item.donor_name}
          </p>
          <p className="muted">📍 {item.address}</p>
          <p className="muted">Pickup before {new Date(item.expires_at).toLocaleString()}</p>

          <div className="actions">
            {claims[item.id] ? (
              <span className={`badge ${claims[item.id]}`}>
                Your request: {claims[item.id]}
              </span>
            ) : (
              <button onClick={() => handleClaim(item)} disabled={!user.is_verified}>
                {user.is_verified ? 'Request this food' : 'Verification needed'}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}