import { API_BASE_URL, API_PREFIX, DEFAULT_TIMEOUT_MS } from "./config";
import { DecodeError, type Decoder, object, string } from "./decode";
import { ApiError, decodeApiError } from "./errors";
import { tokenStore } from "./tokens";

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** JSON body. */
  json?: unknown;
  /** Multipart body (file uploads). Do not set Content-Type yourself, fetch adds the boundary. */
  form?: FormData;
  /** false for the public routes (login, signup, plans, help...). Default true. */
  auth?: boolean;
  timeoutMs?: number;
  signal?: AbortSignal;
}

interface RawResponse {
  ok: boolean;
  status: number;
  body: unknown;
}

let onSignedOut: (() => void) | null = null;

/** The session provider registers here so a dead session (refresh failed) sends the user to login. */
export const setSignedOutHandler = (handler: (() => void) | null) => {
  onSignedOut = handler;
};

/** One fetch: adds the base URL, bearer token and timeout, and parses the body. Never throws on HTTP errors. */
async function send(path: string, opts: RequestOptions, token: string | null): Promise<RawResponse> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: string | FormData | undefined;
  if (opts.form) {
    body = opts.form;
  } else if (opts.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.json);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  opts.signal?.addEventListener("abort", () => controller.abort());

  try {
    const res = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
      method: opts.method ?? "GET",
      headers,
      body,
      signal: controller.signal,
    });

    const raw = await res.text();
    let parsed: unknown = null;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = raw; // an HTML error page from a proxy, for example
      }
    }
    return { ok: res.ok, status: res.status, body: parsed };
  } catch {
    const timedOut = controller.signal.aborted && !opts.signal?.aborted;
    throw new ApiError({
      kind: timedOut ? "timeout" : "network",
      status: 0,
      message: timedOut
        ? "The server took too long to answer. Please try again."
        : "Can't reach the server. Check your connection and try again.",
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * An expired access token comes back as 403 "Token is invalid or expired" (InvalidToken),
 * a revoked one as 401 (RevokedToken). Both mean: try the refresh token.
 */
const isTokenRejected = ({ status, body }: RawResponse) =>
  status === 401 ||
  (status === 403 &&
    typeof body === "object" &&
    body !== null &&
    (body as { message?: unknown }).message === "Token is invalid or expired");

const refreshResponse = object({ access_token: string });

async function doRefresh(): Promise<boolean> {
  const refreshToken = await tokenStore.getRefresh();
  if (!refreshToken) return false;

  try {
    // GET /auth/refresh-token takes the refresh token as the bearer
    const res = await send("/auth/refresh-token", {}, refreshToken);
    if (!res.ok) return false;
    await tokenStore.setAccess(refreshResponse(res.body).access_token);
    return true;
  } catch {
    return false;
  }
}

let refreshing: Promise<boolean> | null = null;

/** Parallel requests that hit an expired token share one refresh call. */
const refreshAccessToken = () => {
  refreshing ??= doRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

/** The "exp" claim of a JWT in milliseconds, or null when the token cannot be read. */
function expiryOf(token: string): number | null {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(globalThis.atob(payload + "=".repeat((4 - (payload.length % 4)) % 4)));
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * An access token that is good for at least another minute (refreshed first when it is about to expire).
 * For the places that cannot go through request(), such as <Image source={{ uri, headers }} />.
 */
export async function getValidAccessToken(): Promise<string | null> {
  const token = await tokenStore.getAccess();
  const expiry = token ? expiryOf(token) : null;

  if (!token || (expiry !== null && expiry - Date.now() < 60_000)) {
    if (await refreshAccessToken()) return tokenStore.getAccess();
  }

  return token;
}

async function endSession(): Promise<never> {
  await tokenStore.clear();
  onSignedOut?.();
  throw new ApiError({ kind: "http", status: 401, message: "Your session has ended. Please sign in again." });
}

/**
 * The one entry point every endpoint goes through:
 *   request -> (refresh the token once if it expired) -> map HTTP errors to ApiError -> decode the JSON.
 */
export async function request<T>(path: string, decode: Decoder<T>, opts: RequestOptions = {}): Promise<T> {
  const auth = opts.auth ?? true;

  let token: string | null = null;
  if (auth) {
    token = await tokenStore.getAccess();
    if (!token && !(await refreshAccessToken())) return endSession();
    token = await tokenStore.getAccess();
  }

  let res = await send(path, opts, token);

  if (auth && isTokenRejected(res)) {
    if (!(await refreshAccessToken())) return endSession();
    res = await send(path, opts, await tokenStore.getAccess());
    if (isTokenRejected(res)) return endSession();
  }

  if (!res.ok) throw decodeApiError(res.status, res.body);

  try {
    return decode(res.body);
  } catch (error) {
    if (error instanceof DecodeError) {
      throw new ApiError({
        kind: "decode",
        status: res.status,
        message: "The server sent an unexpected response. Please update the app and try again.",
      });
    }
    throw error;
  }
}
