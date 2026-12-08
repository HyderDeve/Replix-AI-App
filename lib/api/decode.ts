/**
 * Tiny runtime decoders. FastAPI hands the app untyped JSON; every endpoint pipes its response
 * through one of these so a screen only ever sees data that really has the declared shape, and a
 * backend change shows up as a readable DecodeError ("$.features[2]: expected string, got number")
 * instead of a crash three components away.
 *
 * Unknown extra keys are ignored on purpose, so the backend can add fields without breaking the app.
 */

export class DecodeError extends Error {
  constructor(
    public readonly path: string,
    public readonly expected: string,
    public readonly received: string,
  ) {
    super(`${path}: expected ${expected}, got ${received}`);
    this.name = "DecodeError";
  }
}

export type Decoder<T> = (value: unknown, path?: string) => T;
export type Infer<D> = D extends Decoder<infer T> ? T : never;

const kindOf = (value: unknown): string =>
  value === null ? "null" : Array.isArray(value) ? "array" : typeof value;

const fail = (path: string, expected: string, value: unknown): never => {
  throw new DecodeError(path, expected, kindOf(value));
};

export const string: Decoder<string> = (v, p = "$") => (typeof v === "string" ? v : fail(p, "string", v));

export const number: Decoder<number> = (v, p = "$") =>
  typeof v === "number" && Number.isFinite(v) ? v : fail(p, "number", v);

export const boolean: Decoder<boolean> = (v, p = "$") => (typeof v === "boolean" ? v : fail(p, "boolean", v));

/** Accepts anything, for payloads the app does not look inside. */
export const unknown: Decoder<unknown> = (v) => v;

export const literal =
  <T extends string>(...allowed: T[]): Decoder<T> =>
  (v, p = "$") =>
    typeof v === "string" && (allowed as string[]).includes(v) ? (v as T) : fail(p, allowed.join(" | "), v);

/** FastAPI sends `null` for Optional[...] fields and may omit them: both become `null`. */
export const nullable =
  <T>(inner: Decoder<T>): Decoder<T | null> =>
  (v, p = "$") =>
    v === null || v === undefined ? null : inner(v, p);

/** Use `fallback` when the field is missing or null. */
export const withDefault =
  <T>(inner: Decoder<T>, fallback: T): Decoder<T> =>
  (v, p = "$") =>
    v === null || v === undefined ? fallback : inner(v, p);

export const array =
  <T>(item: Decoder<T>): Decoder<T[]> =>
  (v, p = "$") =>
    Array.isArray(v) ? v.map((entry, i) => item(entry, `${p}[${i}]`)) : fail(p, "array", v);

/** A string-keyed map, e.g. the credit price tables (`{"5": 10, "10": 20}`). */
export const record =
  <T>(item: Decoder<T>): Decoder<Record<string, T>> =>
  (v, p = "$") => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return fail(p, "object", v);
    const out: Record<string, T> = {};
    for (const [key, entry] of Object.entries(v)) out[key] = item(entry, `${p}.${key}`);
    return out;
  };

export const object =
  <S extends Record<string, Decoder<any>>>(shape: S): Decoder<{ [K in keyof S]: Infer<S[K]> }> =>
  (v, p = "$") => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return fail(p, "object", v);
    const source = v as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(shape)) out[key] = shape[key](source[key], `${p}.${key}`);
    return out as { [K in keyof S]: Infer<S[K]> };
  };

/** Lists the AI fills in by hand: keep the strings, drop anything else instead of failing the call. */
export const lenientStrings: Decoder<string[]> = (v) =>
  Array.isArray(v) ? v.filter((entry): entry is string => typeof entry === "string") : [];
