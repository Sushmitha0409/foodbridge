import TimeLeft, { timeInfo } from './TimeLeft';

export default function ListingRow({ item, selected = false, showDonor = false, children }) {
  const isOpen = item.status === 'available';
  const tone = isOpen ? timeInfo(item.expires_at).tone : 'done';

  return (
    <article className={`item ${tone}${selected ? ' selected' : ''}`}>
      <div className="item-main">
        <h3>{item.title}</h3>
        <p className="muted small">
          {item.quantity} {item.unit}, {item.category}
          {showDonor ? `, from ${item.donor_name}` : ''}
        </p>
        <p className="muted small">{item.address}</p>
      </div>

      <div className="item-side">
        {item.distance_km !== undefined && (
          <span className="distance">{item.distance_km} km away</span>
        )}
        {isOpen ? (
          <TimeLeft expiresAt={item.expires_at} />
        ) : (
          <span className={`badge ${item.status}`}>{item.status}</span>
        )}
        {children && <div className="item-actions">{children}</div>}
      </div>
    </article>
  );
}