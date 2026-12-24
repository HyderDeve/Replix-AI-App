import { request } from "./client";
import { object, string } from "./decode";

/** POST /reports/ */
export const createReport = (json: { output_id?: string; kind: "photo" | "ad" | "video"; reason: string }) =>
  request("/reports/", object({ id: string }), { method: "POST", json });
