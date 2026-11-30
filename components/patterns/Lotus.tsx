/** Nelum (lotus) rosette. Step badges 1–4 and the loading spinner. */
const PETALS = 8;

export function LotusRosette({ size = 48, className = "", spinning = false, label }: { size?: number; className?: string; spinning?: boolean; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className={spinning ? "anim-spin" : ""} style={{ transformOrigin: "32px 32px" }}>
        {Array.from({ length: PETALS }).map((_, i) => (
          <path
            key={i}
            d="M32 6 C38 14 38 22 32 28 C26 22 26 14 32 6z"
            fill={i % 2 ? "var(--lotus)" : "var(--saffron)"}
            opacity={0.9}
            transform={`rotate(${(360 / PETALS) * i} 32 32)`}
          />
        ))}
      </g>
      <circle cx="32" cy="32" r="6" fill="var(--maroon)" />
      <circle cx="32" cy="32" r="2.2" fill="var(--saffron)" />
    </svg>
  );
}

export function StepBadge({ n, done = false }: { n: number; done?: boolean }) {
  return (
    <span className="relative inline-grid h-12 w-12 shrink-0 place-items-center" aria-hidden="true">
      <LotusRosette size={48} className={done ? "anim-bloom" : "opacity-80"} />
      <span className="absolute text-sm font-bold text-[#fffaf0]">{n}</span>
    </span>
  );
}
