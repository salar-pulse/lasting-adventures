import { readStore } from "@/lib/content-store";

export const defaultLandingOverlayColor = "#17352a";
export const defaultLandingOverlayOpacity = 48;

export type LandingLook = {
  overlayColor: string;
  overlayOpacity: number;
};

export function readLandingColor(value: unknown) {
  if (typeof value !== "string") return defaultLandingOverlayColor;
  const hex = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : defaultLandingOverlayColor;
}

export function readLandingOpacity(value: unknown) {
  const opacity = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(opacity)) return defaultLandingOverlayOpacity;
  return Math.min(100, Math.max(0, Math.round(opacity)));
}

export function normalizeLandingLook(value: unknown): LandingLook {
  const record = value && typeof value === "object" ? (value as { overlayColor?: unknown; overlayOpacity?: unknown }) : {};
  return {
    overlayColor: readLandingColor(record.overlayColor),
    overlayOpacity: readLandingOpacity(record.overlayOpacity),
  };
}

export function landingLook(path: string): LandingLook {
  const key = path === "/" ? "/" : path.replace(/\/+$/, "");
  return normalizeLandingLook(readStore().landings[key]);
}

export function landingWash(color: string, opacity: number) {
  const hex = /^#[0-9a-fA-F]{6}$/.test(color) ? color.slice(1) : defaultLandingOverlayColor.slice(1);
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  const alpha = Math.min(100, Math.max(0, opacity)) / 100;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
