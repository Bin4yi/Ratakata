"use client";

import { useState } from "react";

/**
 * Lightweight SVG charts (no chart library, keeps the JS budget small).
 * Single series → no legend; the card title names it. Thin 2 px line, ≥8 px markers, recessive
 * grid, hover/tap tooltip, and a visually hidden table for screen readers.
 */
export function formatUsd(v: number) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(v >= 1e8 ? 0 : 1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${Math.round(v)}`;
}

export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const w = 96;
  const h = 28;
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  const pts = values.map((v, i) => [(i / Math.max(values.length - 1, 1)) * (w - 4) + 2, h - 3 - ((v - min) / (max - min || 1)) * (h - 6)]);
  const up = values.at(-1)! >= values[0];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={up ? "var(--leaf-ink)" : "var(--clay-ink)"} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r="3" fill={up ? "var(--leaf-ink)" : "var(--clay-ink)"} />
    </svg>
  );
}

export function LineChart({ years, values, title, caption }: { years: number[]; values: number[]; title: string; caption: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 320;
  const H = 170;
  const pad = { l: 44, r: 12, t: 12, b: 26 };
  const max = Math.max(...values, 1) * 1.1;
  const x = (i: number) => pad.l + (i / Math.max(years.length - 1, 1)) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (v / max) * (H - pad.t - pad.b);
  const ticks = [0, 0.5, 1].map((k) => k * max);
  const path = values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const area = `${path} L${x(values.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}. ${caption}`} onMouseLeave={() => setHover(null)}>
        {ticks.map((tv, i) => (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={y(tv)} y2={y(tv)} stroke="var(--border)" strokeWidth="1" />
            <text x={pad.l - 6} y={y(tv) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">
              {formatUsd(tv)}
            </text>
          </g>
        ))}
        <path d={area} fill="var(--peacock)" opacity="0.1" />
        <path d={path} fill="none" stroke="var(--link)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {values.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r={hover === i ? 5.5 : 4} fill="var(--surface)" stroke="var(--link)" strokeWidth="2" />
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">
              {years[i]}
            </text>
            {/* Hit target bigger than the mark, works for touch too. */}
            <rect
              x={x(i) - 22}
              y={pad.t}
              width={44}
              height={H - pad.t - pad.b}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onClick={() => setHover(i)}
              onFocus={() => setHover(i)}
              tabIndex={0}
              aria-label={`${years[i]}: ${formatUsd(v)}`}
            />
          </g>
        ))}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="var(--muted)" strokeDasharray="3 3" />}
      </svg>
      {hover !== null && (
        <div className="card pointer-events-none absolute -translate-x-1/2 px-2 py-1 text-xs font-semibold" style={{ left: `${(x(hover) / W) * 100}%`, top: 0 }}>
          {years[hover]}: {formatUsd(values[hover])}
        </div>
      )}
      <figcaption className="mt-1 text-xs text-muted">{caption}</figcaption>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {years.map((yr, i) => (
            <tr key={yr}>
              <th scope="row">{yr}</th>
              <td>{formatUsd(values[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Horizontal bars for top buyer countries (one hue, magnitude). Labels in text colour. */
export function BuyerBars({ buyers }: { buyers: { iso2: string; name: string; value: number; flag: string }[] }) {
  const max = Math.max(...buyers.map((b) => b.value), 1);
  return (
    <ul className="space-y-2">
      {buyers.map((b) => (
        <li key={b.name} className="grid grid-cols-[1.6rem_minmax(0,7rem)_1fr_auto] items-center gap-2 text-sm">
          <span aria-hidden="true" className="text-lg">
            {b.flag}
          </span>
          <span className="truncate">{b.name}</span>
          <span className="h-3 rounded-r-[4px] bg-peacock dark:bg-link" style={{ width: `${Math.max(4, (b.value / max) * 100)}%` }} aria-hidden="true" />
          <span className="tabular-nums font-semibold">{formatUsd(b.value)}</span>
        </li>
      ))}
    </ul>
  );
}
