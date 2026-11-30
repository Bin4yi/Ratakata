/** WCAG 2.x contrast ratio helpers + the text/background pairs the UI actually uses. */
function lum(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export const THEMES = {
  light: { bg: "#f5ebd7", surface: "#fffaf0", surface2: "#efe2c8", text: "#1e1a17", muted: "#5a4d40", primary: "#7a1f1f", onPrimary: "#fffaf0", accent: "#e3a21a", onAccent: "#1e1a17", link: "#0e5e63", white: "#ffffff", badge: "#8b4520", saffronInk: "#7a5000", clayInk: "#8b4520", leafInk: "#2f6a2b", lotusInk: "#8e2f4a", peacock: "#0e5e63" },
  dark: { bg: "#14110f", surface: "#1f1a16", surface2: "#2a231d", text: "#f5ebd7", muted: "#c9b89a", primary: "#e8857a", onPrimary: "#14110f", accent: "#e3a21a", onAccent: "#14110f", link: "#5fc0c4", white: "#ffffff", badge: "#8b4520", saffronInk: "#f0bd55", clayInk: "#e39a6f", leafInk: "#8fcf88", lotusInk: "#f2a9bb", peacock: "#0e5e63" },
} as const;

type Key = keyof (typeof THEMES)["light"];
/** [foreground, background, minimum ratio]. 4.5 = normal text, 3 = large text / UI parts. */
export const PAIRS: [Key, Key, number][] = [
  ["text", "bg", 4.5],
  ["text", "surface", 4.5],
  ["text", "surface2", 4.5],
  ["muted", "bg", 4.5],
  ["muted", "surface", 4.5],
  ["muted", "surface2", 4.5],
  ["primary", "bg", 4.5],
  ["primary", "surface", 4.5],
  ["onPrimary", "primary", 4.5],
  ["onAccent", "accent", 4.5],
  ["link", "bg", 4.5],
  ["link", "surface", 4.5],
  ["saffronInk", "bg", 4.5],
  ["saffronInk", "surface", 4.5],
  ["clayInk", "surface", 4.5],
  ["clayInk", "surface2", 4.5],
  ["leafInk", "surface", 4.5],
  ["leafInk", "surface2", 4.5],
  ["lotusInk", "surface", 4.5],
  ["saffronInk", "surface2", 4.5],
  ["primary", "surface2", 4.5],
  ["white", "peacock", 4.5],
  ["white", "badge", 4.5],
  ["text", "surface2", 4.5],
];

export function checkAll() {
  const rows: { theme: string; fg: string; bg: string; ratio: number; min: number; pass: boolean }[] = [];
  for (const [theme, c] of Object.entries(THEMES)) {
    for (const [fg, bg, min] of PAIRS) {
      const ratio = contrast(c[fg], c[bg]);
      rows.push({ theme, fg, bg, ratio: Math.round(ratio * 100) / 100, min, pass: ratio >= min });
    }
  }
  return rows;
}
