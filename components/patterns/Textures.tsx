/** Beeralu lace grid: a very faint background texture for the main canvas. */
export function BeeraluLace() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" style={{ opacity: "var(--pattern-opacity)" }}>
      <svg width="100%" height="100%">
        <defs>
          <pattern id="beeralu" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="18" cy="18" r="7" fill="none" stroke="var(--maroon)" strokeWidth="0.9" />
            <circle cx="18" cy="18" r="2" fill="var(--maroon)" />
            <path d="M0 0 L36 36 M36 0 L0 36" stroke="var(--maroon)" strokeWidth="0.5" />
            <circle cx="0" cy="0" r="3" fill="none" stroke="var(--peacock)" strokeWidth="0.7" />
            <circle cx="36" cy="36" r="3" fill="none" stroke="var(--peacock)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#beeralu)" />
      </svg>
      <div className="lace-sweep" />
    </div>
  );
}

/** Batik crackle lines behind hero areas; reveals once on first load. */
export function BatikCrackle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" className={`anim-crackle ${className}`}>
      <g fill="none" stroke="var(--saffron)" strokeWidth="0.8" opacity="0.35">
        <path d="M0 30 L40 26 L62 40 L110 34 L140 50 L190 44 L230 60 L300 52" />
        <path d="M10 90 L50 80 L70 94 L120 86 L160 100 L210 92 L260 104 L300 96" />
        <path d="M62 40 L70 94 M140 50 L120 86 M230 60 L210 92 M40 26 L30 0 M190 44 L200 0" />
        <path d="M110 34 L124 62 L160 100 M260 104 L250 120 M50 80 L44 120" />
      </g>
    </svg>
  );
}
