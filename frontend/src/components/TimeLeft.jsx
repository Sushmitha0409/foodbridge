import { useEffect, useState } from 'react';

export function timeInfo(expiresAt, now = Date.now()) {
  const ms = new Date(expiresAt).getTime() - now;
  if (ms <= 0) return { label: 'Expired', tone: 'urgent' };

  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  let label;
  if (days >= 2) label = `${days} days left`;
  else if (hours >= 1) label = `${hours}h ${minutes % 60}m left`;
  else label = `${minutes} min left`;

  const tone = hours >= 6 ? 'fresh' : hours >= 2 ? 'soon' : 'urgent';
  return { label, tone };
}

export default function TimeLeft({ expiresAt }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const { label, tone } = timeInfo(expiresAt, now);
  return <span className={`time-left ${tone}`}>{label}</span>;
}