/** Palapethi: the petal border. Card top edges and the petal-by-petal progress bar. */
export function PalapethiEdge({ className = "", color = "var(--maroon)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <defs>
        <pattern id="palapethi" width="20" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0 H20 V2 C16 2 14 9 10 9 C6 9 4 2 0 2z" fill={color} />
        </pattern>
      </defs>
      <rect width="200" height="10" fill="url(#palapethi)" />
    </svg>
  );
}

/** Progress bar that fills petal by petal (one petal per completed step). */
export function PetalProgress({ total, done, label }: { total: number; done: number; label: string }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={label} className="flex gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 32" className="h-6 w-5" aria-hidden="true">
          <path
            d="M12 1 C20 9 22 20 12 31 C2 20 4 9 12 1z"
            fill={i < done ? "var(--lotus)" : "transparent"}
            stroke={i < done ? "var(--lotus-ink)" : "var(--border)"}
            strokeWidth="2"
            className={i < done ? "anim-bloom" : ""}
            style={{ animationDelay: `${i * 60}ms`, transformOrigin: "12px 31px" }}
          />
        </svg>
      ))}
    </div>
  );
}
