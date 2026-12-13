import type { FulfillmentPlan, WishProfile } from "@/types/wish";

interface ThemeConfig {
  bgTop: string;
  bgBottom: string;
  accent: string;
  iconSvg: string;
}

function pickTheme(wishPrompt: string): ThemeConfig {
  const lower = wishPrompt.toLowerCase();

  if (/skate|board|roller|ice|hockey|snow/.test(lower)) {
    return {
      bgTop: "#1e1b4b",
      bgBottom: "#312e81",
      accent: "#38bdf8",
      iconSvg: `
        <g transform="translate(320, 125)">
          <ellipse cx="0" cy="42" rx="68" ry="12" fill="#0f172a" opacity="0.35"/>
          <rect x="-58" y="8" width="116" height="16" rx="8" fill="#f43f5e" stroke="#18181b" stroke-width="3"/>
          <circle cx="-36" cy="28" r="9" fill="#fde047" stroke="#18181b" stroke-width="3"/>
          <circle cx="36" cy="28" r="9" fill="#fde047" stroke="#18181b" stroke-width="3"/>
          <path d="M-24 8 L-10 -22 L12 -22 L24 8" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
          <circle cx="0" cy="-34" r="14" fill="#fde68a" stroke="#18181b" stroke-width="3"/>
        </g>
      `,
    };
  }

  if (/space|star|moon|planet|rocket|astronaut|galaxy/.test(lower)) {
    return {
      bgTop: "#0f172a",
      bgBottom: "#312e81",
      accent: "#fde047",
      iconSvg: `
        <g transform="translate(320, 120)">
          <path d="M0 -48 C18 -24 22 8 14 32 L-14 32 C-22 8 -18 -24 0 -48 Z" fill="#f8fafc" stroke="#18181b" stroke-width="3"/>
          <circle cx="0" cy="-10" r="10" fill="#38bdf8" stroke="#18181b" stroke-width="2.5"/>
          <path d="M-14 18 L-28 36 L-10 32 Z" fill="#f43f5e" stroke="#18181b" stroke-width="2.5"/>
          <path d="M14 18 L28 36 L10 32 Z" fill="#f43f5e" stroke="#18181b" stroke-width="2.5"/>
          <path d="M-8 34 L0 52 L8 34 Z" fill="#fb923c"/>
        </g>
      `,
    };
  }

  if (/ocean|sea|whale|dolphin|beach|swim|mermaid/.test(lower)) {
    return {
      bgTop: "#0c4a6e",
      bgBottom: "#0284c7",
      accent: "#67e8f9",
      iconSvg: `
        <g transform="translate(320, 125)">
          <path d="M-120 20 Q-60 0 0 20 T120 20 L120 55 L-120 55 Z" fill="#38bdf8" opacity="0.6"/>
          <path d="M-45 10 C-25 -25 25 -25 45 10 C25 22 -25 22 -45 10 Z" fill="#f8fafc" stroke="#18181b" stroke-width="3"/>
          <circle cx="20" cy="4" r="3.5" fill="#18181b"/>
        </g>
      `,
    };
  }

  return {
    bgTop: "#3b0764",
    bgBottom: "#6d28d9",
    accent: "#fde047",
    iconSvg: `
      <g transform="translate(320, 118)">
        <polygon points="0,-42 12,-14 42,-12 18,8 26,38 0,22 -26,38 -18,8 -42,-12 -12,-14" fill="#fde047" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      </g>
    `,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateKeepsakeSvgDataUrl(
  profile: WishProfile,
  keepsake: FulfillmentPlan["child_keepsake"]
): string {
  const theme = pickTheme(profile.wish_prompt);
  const alias = escapeXml(profile.child_alias);
  const rawPrompt = profile.wish_prompt.trim();
  const shortPrompt = escapeXml(
    rawPrompt.length > 64 ? `${rawPrompt.slice(0, 61)}...` : rawPrompt
  );
  const headline = escapeXml(
    keepsake.headline.length > 52
      ? `${keepsake.headline.slice(0, 49)}...`
      : keepsake.headline
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280" width="640" height="280">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${theme.bgTop}"/>
      <stop offset="100%" stop-color="${theme.bgBottom}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="280" fill="url(#sky)"/>
  <circle cx="80" cy="48" r="2.5" fill="#fff" opacity="0.85"/>
  <circle cx="150" cy="32" r="2" fill="#fde047" opacity="0.9"/>
  <circle cx="220" cy="64" r="1.8" fill="#fff" opacity="0.7"/>
  <circle cx="430" cy="42" r="2.5" fill="#fde047" opacity="0.85"/>
  <circle cx="510" cy="70" r="2" fill="#fff" opacity="0.8"/>
  <circle cx="570" cy="38" r="3" fill="${theme.accent}" opacity="0.9"/>
  ${theme.iconSvg}
  <rect x="28" y="192" width="584" height="66" rx="14" fill="#ffffff" fill-opacity="0.92" stroke="#18181b" stroke-width="2.5"/>
  <text x="46" y="216" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#18181b">${alias} — ${headline}</text>
  <text x="46" y="239" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" fill="#52525b">&quot;${shortPrompt}&quot;</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
