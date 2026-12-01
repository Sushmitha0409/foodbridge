export default function RowSkeleton({ count = 3 }) {
  return (
    <div className="item-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-row" key={index} />
      ))}
    </div>
  );
}