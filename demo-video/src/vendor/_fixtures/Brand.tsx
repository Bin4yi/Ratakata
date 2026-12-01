// Ratakata brand pieces for the demo video (re-skin of video-shotcraft's Brand fixture — same exports
// and props, so every adapted shot picks up Ratakata's mark, colours and copy).
// Mark: the lotus rosette from the app (components/patterns/Lotus.tsx); colours: design tokens in
// app/globals.css (maroon, saffron, peacock, lotus, ola cream, ink).
import React from 'react';

export const BRAND = {
  name: 'Ratakata',
  short: 'Ratakata',
  repo: 'ratakata',
  amber: '#E3A21A', // saffron = accent (kept the key name the shots use)
  maroon: '#7A1F1F',
  peacock: '#0E5E63',
  lotus: '#E58FA6',
  ink: '#1E1A17',
  paper: '#F5EBD7', // ola-leaf cream
  slate: '#C9B89A',
  font: '"Fraunces", Georgia, "Noto Sans Sinhala", serif',
  body: '"Inter", "Noto Sans Sinhala", "Noto Sans Tamil", system-ui, sans-serif',
} as const;

export const MARK_PATHS = {
  frame: 'M64 10 C76 26 76 42 64 54 C52 42 52 26 64 10z',
  cut: 'M64 52 a12 12 0 1 0 0.01 0z',
} as const;

/**
 * Lotus mark. frameProgress 0→1 = petals bloom in one by one; cutProgress 0→1 = maroon centre +
 * saffron dot appear. tone only changes the centre ring colour.
 */
export const ShotcraftMark: React.FC<{
  size?: number; tone?: 'dark' | 'light'; frameColor?: string; cutColor?: string;
  frameProgress?: number; cutProgress?: number; style?: React.CSSProperties;
}> = ({ size = 96, tone = 'dark', frameColor, cutColor, frameProgress = 1, cutProgress = 1, style }) => {
  const fp = Math.max(0, Math.min(1, frameProgress));
  const cp = Math.max(0, Math.min(1, cutProgress));
  const petals = 8;
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" style={{ display: 'block', overflow: 'visible', ...style }}>
      {Array.from({ length: petals }).map((_, i) => {
        const local = Math.max(0, Math.min(1, fp * petals - i));
        if (local <= 0) return null;
        return (
          <path
            key={i}
            d={MARK_PATHS.frame}
            fill={frameColor ?? (i % 2 ? BRAND.lotus : BRAND.amber)}
            opacity={0.92 * local}
            transform={`rotate(${i * 45} 64 64) translate(64 64) scale(${0.4 + 0.6 * local}) translate(-64 -64)`}
          />
        );
      })}
      {cp > 0 && (
        <g opacity={cp} transform={`translate(64 64) scale(${0.5 + 0.5 * cp}) translate(-64 -64)`}>
          <circle cx={64} cy={64} r={13} fill={cutColor ?? BRAND.maroon} stroke={tone === 'dark' ? BRAND.paper : 'none'} strokeWidth={tone === 'dark' ? 2 : 0} />
          <circle cx={64} cy={64} r={4.5} fill={BRAND.amber} />
        </g>
      )}
    </svg>
  );
};

export const ShotcraftWordmark: React.FC<{
  size?: number; tone?: 'dark' | 'light'; color?: string; mark?: boolean;
  markScale?: number; gap?: number; weight?: number; fontFamily?: string; style?: React.CSSProperties;
}> = ({ size = 48, tone = 'dark', color, mark = true, markScale = 2.1, gap, weight, fontFamily, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: gap ?? size * 0.45, ...style }}>
    {mark && <ShotcraftMark size={size * markScale} tone={tone} />}
    <span style={{
      fontFamily: fontFamily ?? BRAND.font,
      fontSize: size, fontWeight: weight ?? 700, lineHeight: 1, letterSpacing: '0.01em', whiteSpace: 'nowrap',
      color: color ?? (tone === 'dark' ? BRAND.paper : BRAND.maroon),
    }}>{BRAND.name}</span>
  </div>
);

export const PITCH = {
  en: {
    motto: 'From your village, to the world.',
    taglines: ['Your AI export partner.', 'The AI prepares. You approve.', 'From your village, to the world.'],
    features: ['Find the right product', 'Learn to export', 'Market it', 'Sell safely', 'Sinhala · Tamil · English', 'Works offline', 'Human approval', 'Real trade data'],
    praise: [],
    works: 'Meta Model API · UN Comtrade · Google Cloud Run',
  },
  zh: { motto: '', taglines: [], features: [], praise: [], works: '' },
} as const;
