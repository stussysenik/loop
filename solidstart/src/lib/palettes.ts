import type { Palette, PaletteName } from "./types";

// Curated palettes. Each is a full color story — not just a primary,
// but every token a one-page site needs to feel designed, not generated.
export const PALETTES: Record<PaletteName, Palette> = {
  indigo: {
    name: "indigo",
    bg: "#ffffff",
    surface: "#f5f3ff",
    text: "#3b3b46",
    heading: "#1e1b2e",
    accent: "#6366f1",
    accentSoft: "#8b5cf6",
    accentInk: "#ffffff",
    muted: "#e4e4f0",
    gradient:
      "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)",
  },
  emerald: {
    name: "emerald",
    bg: "#fafaf7",
    surface: "#f0f5ee",
    text: "#3b463b",
    heading: "#1f2a1f",
    accent: "#059669",
    accentSoft: "#10b981",
    accentInk: "#ffffff",
    muted: "#dce6d8",
    gradient:
      "linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)",
  },
  rose: {
    name: "rose",
    bg: "#fffaf9",
    surface: "#fce7e7",
    text: "#463b3b",
    heading: "#2e1b1b",
    accent: "#e11d48",
    accentSoft: "#f43f5e",
    accentInk: "#ffffff",
    muted: "#f0d4d4",
    gradient:
      "linear-gradient(135deg, #e11d48 0%, #f43f5e 50%, #fb7185 100%)",
  },
  amber: {
    name: "amber",
    bg: "#fffdf5",
    surface: "#fef7e6",
    text: "#46403b",
    heading: "#2e251b",
    accent: "#d97706",
    accentSoft: "#f59e0b",
    accentInk: "#ffffff",
    muted: "#f0e4cc",
    gradient:
      "linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
  },
  slate: {
    name: "slate",
    bg: "#fafafa",
    surface: "#f1f5f9",
    text: "#44474c",
    heading: "#1a1d24",
    accent: "#475569",
    accentSoft: "#64748b",
    accentInk: "#ffffff",
    muted: "#e2e8f0",
    gradient:
      "linear-gradient(135deg, #475569 0%, #64748b 50%, #94a3b8 100%)",
  },
  sky: {
    name: "sky",
    bg: "#f8fcff",
    surface: "#e8f4fd",
    text: "#3b4350",
    heading: "#1b2738",
    accent: "#0284c7",
    accentSoft: "#0ea5e9",
    accentInk: "#ffffff",
    muted: "#d4e6f4",
    gradient:
      "linear-gradient(135deg, #0284c7 0%, #0ea5e9 50%, #38bdf8 100%)",
  },
};
