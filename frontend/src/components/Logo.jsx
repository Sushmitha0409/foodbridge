export default function Logo({ size = 28, primary = '#0b7a75', accent = '#e59e1f' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M3 27V16a13 13 0 0 1 26 0v11"
        fill="none"
        stroke={primary}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M10 27v-9a6 6 0 0 1 12 0v9"
        fill="none"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}