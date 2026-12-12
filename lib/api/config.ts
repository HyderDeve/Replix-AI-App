import { Platform } from "react-native";

import type { Area, Mode } from "./types";
import { areas } from "./types";

/**
 * Where the Replix FastAPI backend lives. Set EXPO_PUBLIC_API_URL in .env (see .env.example).
 * The fallbacks are for local development only: the Android emulator reaches the host machine
 * through 10.0.2.2, everything else (iOS simulator, web) through localhost.
 */
const devDefault = Platform.OS === "android" ? "http://10.0.2.2:8000" : "http://localhost:8000";

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? devDefault).replace(/\/+$/, "");

/** Every router in the backend is mounted under this prefix (src/main.py). */
export const API_PREFIX = "/api/v1";

/** Default request timeout. Image analysis calls the AI model, so it gets its own, longer one. */
export const DEFAULT_TIMEOUT_MS = 20_000;
export const ANALYZE_TIMEOUT_MS = 90_000;

/** Backend MAX_UPLOAD_MB (src/config.py). Keep the two in sync. */
export const UPLOAD_MAX_MB = 5;

/**
 * Which parts of the app talk to the FastAPI backend ("live") and which still run on the built-in
 * sample data ("mock"). Generation (jobs), templates and the library have no FastAPI routes yet,
 * so they stay on sample data. Override with EXPO_PUBLIC_API_MODE (see .env.example).
 */
const DEFAULT_MODES: Record<Area, Mode> = {
  auth: "live",
  credits: "live",
  brand: "live",
  products: "live",
  purchases: "live",
  notifications: "live",
  templates: "mock",
  jobs: "mock",
};

export function resolveAreaModes(setting: string | undefined | null): Record<Area, Mode> {
  const modes = { ...DEFAULT_MODES };
  const value = (setting ?? "").trim();
  if (!value) return modes;
  if (value === "all-mock") return Object.fromEntries(areas.map((a) => [a, "mock"])) as Record<Area, Mode>;
  if (value === "all-live") return Object.fromEntries(areas.map((a) => [a, "live"])) as Record<Area, Mode>;
  for (const part of value.split(",")) {
    const [area, mode] = part.split(":").map((s) => s.trim());
    if ((areas as string[]).includes(area) && (mode === "live" || mode === "mock")) modes[area as Area] = mode;
  }
  return modes;
}
