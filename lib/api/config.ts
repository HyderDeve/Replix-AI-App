import { Platform } from "react-native";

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
