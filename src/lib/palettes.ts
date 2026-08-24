import type { Palette, PaletteName } from "./types";

// A restrained, Scandinavian neutral system for generated sites.
//
// There is no saturated accent here. Hierarchy comes from black at varying
// alpha, not hue. Each palette is the same monochrome ladder with a different
// "temperature" of tracking/radius so versions feel distinct without ever
// introducing color. See the scandinavian-design skill: ink is alpha-black over
// a white canvas, never a tinted gray.

export const PALETTES: Record<PaletteName, Palette> = {
  indigo: {
    name: "indigo",
    bg: "#ffffff",
    surface: "#ffffff",
    text: "rgb(0 0 0 / 68%)",
    heading: "#000000",
    accent: "#000000",
    accentSoft: "rgb(0 0 0 / 8%)",
    accentInk: "#ffffff",
    muted: "rgb(0 0 0 / 10%)",
    gradient: "linear-gradient(to bottom, #ffffff, #ffffff)",
  },
  emerald: {
    name: "emerald",
    bg: "#ffffff",
    surface: "rgb(0 0 0 / 3%)",
    text: "rgb(0 0 0 / 64%)",
    heading: "#000000",
    accent: "#000000",
    accentSoft: "rgb(0 0 0 / 6%)",
    accentInk: "#ffffff",
    muted: "rgb(0 0 0 / 10%)",
    gradient: "linear-gradient(to bottom, #ffffff, #ffffff)",
  },
  rose: {
    name: "rose",
    bg: "#ffffff",
    surface: "#ffffff",
    text: "rgb(0 0 0 / 70%)",
    heading: "#000000",
    accent: "#000000",
    accentSoft: "rgb(0 0 0 / 10%)",
    accentInk: "#ffffff",
    muted: "rgb(0 0 0 / 12%)",
    gradient: "linear-gradient(to bottom, #ffffff, #ffffff)",
  },
  amber: {
    name: "amber",
    bg: "#ffffff",
    surface: "rgb(0 0 0 / 4%)",
    text: "rgb(0 0 0 / 66%)",
    heading: "#000000",
    accent: "#000000",
    accentSoft: "rgb(0 0 0 / 7%)",
    accentInk: "#ffffff",
    muted: "rgb(0 0 0 / 10%)",
    gradient: "linear-gradient(to bottom, #ffffff, #ffffff)",
  },
  slate: {
    name: "slate",
    bg: "#ffffff",
    surface: "#ffffff",
    text: "rgb(0 0 0 / 62%)",
    heading: "#000000",
    accent: "#000000",
    accentSoft: "rgb(0 0 0 / 5%)",
    accentInk: "#ffffff",
    muted: "rgb(0 0 0 / 9%)",
    gradient: "linear-gradient(to bottom, #ffffff, #ffffff)",
  },
  sky: {
    name: "sky",
    bg: "#ffffff",
    surface: "rgb(0 0 0 / 3%)",
    text: "rgb(0 0 0 / 68%)",
    heading: "#000000",
    accent: "#000000",
    accentSoft: "rgb(0 0 0 / 6%)",
    accentInk: "#ffffff",
    muted: "rgb(0 0 0 / 10%)",
    gradient: "linear-gradient(to bottom, #ffffff, #ffffff)",
  },
};
