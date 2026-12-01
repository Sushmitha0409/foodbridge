import { Link } from 'react-router-dom';
import TimeLeft, { timeInfo } from '../components/TimeLeft';

const inMinutes = (minutes) => new Date(Date.now() + minutes * 60000).toISOString();

const SAMPLE = [
  { id: 1, title: 'Veg biryani', detail: '20 plates, Madhapur', distance: '1.5 km', expires: inMinutes(95) },
  { id: 2, title: 'Chapati and dal', detail: '15 plates, Gachibowli', distance: '3.0 km', expires: inMinutes(260) },
  { id: 3, title: 'Bread loaves', detail: '30 pieces, Banjara Hills', distance: '6.8 km', expires: inMinutes(1900) },
];

export default function Landing() {
  return (
    <div>
      <section className="hero">
        <div>
          <h1>Match surplus food with nearby NGOs before it spoils.</h1>
          <p className="lead">
            Restaurants, function halls and households post what is left over. Verified NGOs see it
            on a map, request it, and collect it.
          </p>
          <div className="hero-actions">
            <Link to="/register?role=donor" className="btn large">Post surplus food</Link>
            <Link to="/register?role=receiver" className="btn large secondary">Find food near you</Link>
          </div>
          <p className="muted small">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>

        <div className="board" aria-label="Example listings">
          <p className="board-title">Example listings near HITEC City</p>
          {SAMPLE.map((item, index) => (
            <div
              key={item.id}
              className={`board-row ${timeInfo(item.expires).tone}`}
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <div className="board-main">
                <strong>{item.title}</strong>
                <span className="muted small">{item.detail}</span>
              </div>
              <div className="board-side">
                <span className="distance">{item.distance}</span>
                <TimeLeft expiresAt={item.expires} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="steps-section">
        <h2>How a donation works</h2>
        <ol className="steps">
          <li>A donor posts the food with a location and a pickup deadline.</li>
          <li>Verified NGOs nearby see it on the map, sorted by distance, and request it.</li>
          <li>The donor approves one request. The other requests are closed automatically.</li>
          <li>The NGO collects the food, and the donor marks it as collected.</li>
        </ol>
      </section>

      <p className="muted small footer-note">
        FoodBridge, Hyderabad. NGOs are verified by an admin before they can request food.
      </p>
    </div>
  );
}