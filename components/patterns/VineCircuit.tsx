/**
 * Signature motif: a liyawela vine grows across the hero and, where it ends,
 * turns into thin circuit-board lines with glowing nodes ("tradition becoming technology").
 * Pure SVG + CSS stroke-dashoffset animation. Respects reduced motion via globals.css.
 */
export function VineCircuit({ className = "", animate = true }: { className?: string; animate?: boolean }) {
  return (
    <svg viewBox="0 0 360 90" aria-hidden="true" className={`${animate ? "anim-vine" : ""} ${className}`} fill="none">
      <path
        className="vine"
        style={{ ["--len" as string]: 420 }}
        d="M0 60 C25 30 50 30 62 52 S95 80 110 56 S140 26 156 48 S186 72 200 50"
        stroke="var(--saffron)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {[[62, 52], [110, 56], [156, 48]].map(([x, y], i) => (
        <path key={i} className="vine" style={{ ["--len" as string]: 60 }} d={`M${x} ${y} c-8 -12 -20 -12 -22 -3 c8 3 16 3 22 3z`} stroke="var(--lotus)" strokeWidth="1.4" />
      ))}
      <g stroke="var(--link)" strokeWidth="1.4" strokeLinecap="round">
        <path className="circuit" style={{ ["--len" as string]: 200 }} d="M200 50 H236 L248 38 H292 L304 26 H360" />
        <path className="circuit" style={{ ["--len" as string]: 160 }} d="M236 50 L250 64 H300 L312 76 H360" />
        <path className="circuit" style={{ ["--len" as string]: 80 }} d="M270 38 V18 H320" />
      </g>
      {[[236, 50], [248, 38], [292, 38], [250, 64], [300, 64], [270, 18], [320, 18], [304, 26]].map(([x, y], i) => (
        <circle key={i} className="node" cx={x} cy={y} r="3" fill="var(--accent)" />
      ))}
    </svg>
  );
}
