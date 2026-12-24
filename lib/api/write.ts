import { request } from "./client";
import { ANALYZE_TIMEOUT_MS } from "./config";
import { object, string } from "./decode";

export type WriteField = "script" | "motion" | "idea" | "ending" | "story";

/** POST /write/ */
export const writeText = (json: { field: WriteField; product_name: string; product_description: string }) =>
  request("/write/", object({ text: string }), { method: "POST", json, timeoutMs: ANALYZE_TIMEOUT_MS });
