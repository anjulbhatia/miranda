/** Mirrors apps/client/theme.json (warm paper, deep green, chart palette). */
export const COLORS = {
  light: {
    background: "#FBFAF6",
    foreground: "#1C1B17",
    card: "#FFFFFF",
    primary: "#2F5D3E",
    primaryForeground: "#FFFFFF",
    secondary: "#F0EEE4",
    mutedForeground: "#7A7668",
    accent: "#E9F0E4",
    accentForeground: "#22452E",
    destructive: "#C2410C",
    border: "#E6E1D3",
    chart: ["#2F5D3E", "#D9A441", "#7A8FB0", "#C4744E", "#8A7CA8"],
  },
  dark: {
    background: "#121311",
    foreground: "#EDEAE0",
    card: "#1A1C19",
    primary: "#9DBE8C",
    primaryForeground: "#12261A",
    secondary: "#1E201C",
    mutedForeground: "#9B978A",
    accent: "#26301F",
    accentForeground: "#D7E8C8",
    destructive: "#EA7A4D",
    border: "#2B2D28",
    chart: ["#9DBE8C", "#E3B95C", "#93A8C4", "#D88F66", "#A99BC4"],
  },
} as const;

export type Palette = (typeof COLORS)[keyof typeof COLORS];

export const CAT_COLORS: Record<string, string> = {
  Life: "#2F5D3E",
  Work: "#7A8FB0",
  Health: "#C4744E",
  Learning: "#D9A441",
  Home: "#8A7CA8",
  People: "#5B8C7A",
};

export const FONTS = {
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansSemiBold: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
  serif: "InstrumentSerif_400Regular",
  serifItalic: "InstrumentSerif_400Regular_Italic",
} as const;
