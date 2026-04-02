// VidLinkVault Design Tokens — matches website & mockups exactly
export const colors = {
  // Backgrounds
  bg: "#080c14",
  bgCard: "#0e1420",
  bgCard2: "#111827",
  bgInput: "rgba(15,20,30,0.9)",

  // Primary cyan accent
  primary: "#00d2ff",
  primaryMuted: "rgba(0,210,255,0.12)",
  primaryBorder: "rgba(0,210,255,0.3)",
  primaryGlow: "rgba(0,210,255,0.35)",
  primaryDim: "rgba(0,210,255,0.06)",
  primaryActive: "rgba(0,210,255,0.08)",

  // Text
  text: "#e2e8f0",
  textPrimary: "#e2e8f0",
  textSecondary: "#94a3b8",
  textMuted: "#64748b",

  // Borders
  border: "rgba(255,255,255,0.07)",
  borderLight: "rgba(255,255,255,0.12)",
  borderStrong: "rgba(255,255,255,0.15)",

  // Status
  success: "#22c55e",
  error: "#ef4444",
  warning: "#f59e0b",
  info: "#3b82f6",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const typography = {
  displayLarge: { fontSize: 30, fontWeight: "900" as const, color: "#fff", letterSpacing: 2 },
  displayMedium: { fontSize: 20, fontWeight: "800" as const, color: "#fff", letterSpacing: 1.5 },
  displaySmall: { fontSize: 15, fontWeight: "700" as const, color: "#fff", letterSpacing: 1 },
  sectionLabel: { fontSize: 9, fontWeight: "700" as const, color: colors.textMuted, letterSpacing: 2.5, textTransform: "uppercase" as const },
  h1: { fontSize: 28, fontWeight: "700" as const, color: "#fff" },
  h2: { fontSize: 22, fontWeight: "700" as const, color: "#fff" },
  h3: { fontSize: 18, fontWeight: "600" as const, color: "#fff" },
  body: { fontSize: 14, fontWeight: "500" as const, color: colors.text },
  bodySmall: { fontSize: 12, fontWeight: "400" as const, color: colors.textSecondary },
  caption: { fontSize: 11, fontWeight: "400" as const, color: colors.textMuted },
  label: { fontSize: 11, fontWeight: "600" as const, color: colors.textMuted, textTransform: "uppercase" as const, letterSpacing: 1.5 },
};

// Platform badge styles (glass effect matching mockups)
export const PLATFORM_BADGE: Record<string, { bg: string; text: string; border: string }> = {
  youtube:        { bg: "rgba(180,30,30,0.4)",   text: "#f87171", border: "rgba(239,68,68,0.4)" },
  youtube_shorts: { bg: "rgba(180,30,30,0.4)",   text: "#f87171", border: "rgba(239,68,68,0.4)" },
  rumble:         { bg: "rgba(20,100,40,0.4)",   text: "#4ade80", border: "rgba(34,197,94,0.4)" },
  facebook:       { bg: "rgba(20,50,140,0.4)",   text: "#93c5fd", border: "rgba(59,130,246,0.4)" },
  instagram:      { bg: "rgba(140,20,80,0.4)",   text: "#f9a8d4", border: "rgba(236,72,153,0.4)" },
  tiktok:         { bg: "rgba(0,100,100,0.4)",   text: "#5eead4", border: "rgba(20,184,166,0.4)" },
  twitter:        { bg: "rgba(10,50,80,0.4)",    text: "#7dd3fc", border: "rgba(14,165,233,0.4)" },
  twitch:         { bg: "rgba(80,20,120,0.4)",   text: "#c084fc", border: "rgba(168,85,247,0.4)" },
  vimeo:          { bg: "rgba(20,80,100,0.4)",   text: "#67e8f9", border: "rgba(6,182,212,0.4)" },
  dailymotion:    { bg: "rgba(0,40,100,0.4)",    text: "#93c5fd", border: "rgba(59,130,246,0.4)" },
  odysee:         { bg: "rgba(120,20,20,0.4)",   text: "#fca5a5", border: "rgba(239,68,68,0.4)" },
  bitchute:       { bg: "rgba(120,60,10,0.4)",   text: "#fdba74", border: "rgba(249,115,22,0.4)" },
  other:          { bg: "rgba(40,40,60,0.4)",    text: "#94a3b8", border: "rgba(100,116,139,0.4)" },
};

export const PLATFORM_LABELS: Record<string, string> = {
  youtube: "YouTube",
  youtube_shorts: "YouTube Shorts",
  rumble: "Rumble",
  facebook: "Facebook",
  instagram: "Instagram",
  twitter: "Twitter / X",
  vimeo: "Vimeo",
  tiktok: "TikTok",
  twitch: "Twitch",
  dailymotion: "Dailymotion",
  odysee: "Odysee",
  bitchute: "BitChute",
  other: "Video",
};

export function getPlatformBadge(platform?: string | null) {
  const p = (platform || "other").toLowerCase();
  return PLATFORM_BADGE[p] ?? PLATFORM_BADGE.other;
}

export function getPlatformLabel(platform?: string | null) {
  const p = (platform || "other").toLowerCase();
  return PLATFORM_LABELS[p] ?? "Video";
}

// Legacy compat
export const PLATFORM_COLORS: Record<string, string> = Object.fromEntries(
  Object.entries(PLATFORM_BADGE).map(([k, v]) => [k, v.text])
);
