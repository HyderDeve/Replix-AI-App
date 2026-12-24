import { request } from "./client";
import { ANALYZE_TIMEOUT_MS } from "./config";
import { type Infer, array, boolean, literal, nullable, number, object, string, withDefault } from "./decode";

const output = object({ id: string, image_url: nullable(string), video_url: nullable(string) });

const review = object({
  frames: array(string),
  shots: array(object({ beat: string, frame: nullable(string), motion: string })),
  redos_left: number,
  issues: array(array(string)),
  sound: nullable(object({ voiceover: withDefault(string, ""), music: withDefault(string, ""), tagline: withDefault(string, "") })),
});

const jobDecoder = object({
  id: string,
  status: literal("queued", "running", "done", "failed"),
  progress: number,
  refunded: boolean,
  error: nullable(string),
  outputs: array(output),
  review: nullable(review),
});
export type Job = Infer<typeof jobDecoder>;

export interface JobCreate {
  studio: string;
  kind: string;
  product_id: string;
  aspect: string;
  count: number;
  seconds?: number;
  note?: string;
  inputs: Record<string, unknown>;
  brand_kit_id?: string;
  show_logo?: boolean;
}

/** POST /jobs/: takes the credits. The server sets the price. */
export const createJob = (json: JobCreate) =>
  request("/jobs/", object({ job_id: string, cost: number }), { method: "POST", json });

/** POST /jobs/{id}/run */
export const runJob = (id: string) => request(`/jobs/${id}/run`, object({ started: boolean }), { method: "POST" });

/** GET /jobs/{id} */
export const getJob = (id: string) => request(`/jobs/${id}`, jobDecoder);

/** POST /jobs/{id}/cancel */
export const cancelJob = (id: string) => request(`/jobs/${id}/cancel`, object({ refunded: number }), { method: "POST" });

/** POST /jobs/{id}/concept. A redo draws a new picture, so it gets the long timeout. */
export const conceptAction = (id: string, json: unknown) =>
  request(`/jobs/${id}/concept`, jobDecoder, { method: "POST", json, timeoutMs: ANALYZE_TIMEOUT_MS * 2 });

/** POST /jobs/cutout */
export const cutout = (product_id: string) =>
  request("/jobs/cutout", object({ output_id: string, image_url: string, cost: number }), {
    method: "POST",
    json: { product_id },
    timeoutMs: ANALYZE_TIMEOUT_MS * 2,
  });
