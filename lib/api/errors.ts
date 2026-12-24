export type ApiErrorKind = "network" | "timeout" | "http" | "decode";

export interface FieldError {
  field: string;
  message: string;
}

interface ApiErrorInit {
  kind: ApiErrorKind;
  status: number;
  message: string;
  resolution?: string | null;
  fieldErrors?: FieldError[];
  code?: string | null;
}

/**
 * The one error type the app handles. `message` is always safe to show to the user;
 * `resolution` is the backend's "what to do next" hint when it sent one.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number; // 0 when no HTTP response was received
  readonly resolution: string | null;
  readonly fieldErrors: FieldError[];
  readonly code: string | null; // e.g. "no_credits", "plan_required"

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = "ApiError";
    this.kind = init.kind;
    this.status = init.status;
    this.resolution = init.resolution ?? null;
    this.fieldErrors = init.fieldErrors ?? [];
    this.code = init.code ?? null;
  }

  /** Message plus the backend's resolution hint, ready for an Alert. */
  get userMessage(): string {
    return this.resolution ? `${this.message}\n${this.resolution}` : this.message;
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    return new ApiError({
      kind: "network",
      status: 0,
      message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
    });
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const text = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

/**
 * The backend answers errors in four different shapes, and this folds them into one ApiError:
 *  1. custom handlers (src/errors.py)         { "message": "...", "Resolution": "..." }
 *  2. HTTPException with a dict detail        { "detail": { "message": "..." } }
 *  3. HTTPException / Starlette / HTTPBearer  { "detail": "Not authenticated" }
 *  4. request validation (422)                { "detail": [{ "loc": [...], "msg": "...", "type": "..." }] }
 */
export function decodeApiError(status: number, body: unknown): ApiError {
  const fallback =
    status >= 500 ? "The server ran into a problem. Please try again." : `Request failed (${status}).`;

  if (isRecord(body)) {
    // 1
    const direct = text(body.message);
    if (direct) {
      return new ApiError({ kind: "http", status, message: direct, resolution: text(body.Resolution), code: text(body.code) });
    }

    const detail = body.detail;

    // 2
    if (isRecord(detail)) {
      const nested = text(detail.message);
      if (nested) {
        return new ApiError({ kind: "http", status, message: nested, resolution: text(detail.Resolution), code: text(detail.code) });
      }
    }

    // 3
    const plain = text(detail);
    if (plain) return new ApiError({ kind: "http", status, message: plain });

    // 4
    if (Array.isArray(detail)) {
      const fieldErrors: FieldError[] = detail.filter(isRecord).map((entry) => ({
        // loc looks like ["body", "email"]; the first part only says where the field came from
        field: Array.isArray(entry.loc) ? entry.loc.slice(1).join(".") : "",
        message: text(entry.msg) ?? "Invalid value",
      }));
      const first = fieldErrors[0];
      return new ApiError({
        kind: "http",
        status,
        message: first ? (first.field ? `${first.field}: ${first.message}` : first.message) : "Some fields are invalid.",
        fieldErrors,
      });
    }
  }

  return new ApiError({ kind: "http", status, message: fallback });
}
