export function Mark() {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true" className="mark">
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x="17.6" width="4.8" height="40" transform={`rotate(${30 * i} 20 20)`} />
      ))}
    </svg>
  );
}

export function Spiral() {
  return (
    <svg
      className="spiral"
      viewBox="0 0 44 36"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.8"
    >
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse
          key={i}
          cx={22 + i * 0.24}
          cy={18 + i * 0.4}
          rx={20 - i * 2.65}
          ry={14 - i * 2}
          transform={`rotate(${-22 - 3 * i} 22 18)`}
        />
      ))}
    </svg>
  );
}
