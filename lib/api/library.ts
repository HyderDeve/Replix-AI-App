import { request } from "./client";
import { type Infer, array, literal, nullable, number, object, string } from "./decode";

const entry = object({
  id: string,
  job_id: string,
  kind: literal("photo", "ad", "video"),
  studio: string,
  title: string,
  image_url: nullable(string),
  video_url: nullable(string),
  aspect: string,
  created_at: string,
});
export type LibraryItem = Infer<typeof entry>;

/** GET /library/ (newest first, 100 per page) */
export const listLibrary = (offset = 0) =>
  request(`/library/?limit=100&offset=${offset}`, object({ items: array(entry), total: number }));

/** DELETE /library/ */
export const deleteLibrary = (ids: string[]) =>
  request("/library/", object({ deleted: number }), { method: "DELETE", json: { ids } });
