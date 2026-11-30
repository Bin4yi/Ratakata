/** Liyawela: the flowing vine scroll of Kandyan art. Used as dividers and header borders. */
export function Liyawela({ className = "", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 320 24" preserveAspectRatio="none" aria-hidden="true" className={className} fill="none">
      <path
        d="M0 12 C20 0 40 0 50 12 S80 24 90 12 S120 0 130 12 S160 24 170 12 S200 0 210 12 S240 24 250 12 S280 0 290 12 S310 20 320 12"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {[50, 130, 210, 290].map((x) => (
        <path key={x} d={`M${x} 12 c-6 -8 -14 -8 -16 -2 c6 2 12 2 16 2z`} fill={color} opacity="0.8" />
      ))}
      {[90, 170, 250].map((x) => (
        <path key={x} d={`M${x} 12 c6 8 14 8 16 2 c-6 -2 -12 -2 -16 -2z`} fill={color} opacity="0.8" />
      ))}
    </svg>
  );
}
