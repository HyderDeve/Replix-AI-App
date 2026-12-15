import { getValidAccessToken, request } from "./client";
import { ANALYZE_TIMEOUT_MS, API_BASE_URL } from "./config";
import {
  type Infer,
  array,
  boolean,
  lenientStrings,
  nullable,
  number,
  object,
  record,
  string,
  unknown,
  withDefault,
} from "./decode";

/** What the AI strategist saw in the product photo (backend ProductAnalysis). Missing fields become "" / []. */
const analysisDecoder = object({
  product_type: withDefault(string, "Product"),
  colors: lenientStrings,
  materials: lenientStrings,
  visible_text: lenientStrings,
  claims: lenientStrings,
  insights: lenientStrings,
  audiences: lenientStrings,
  selling_angle: withDefault(string, ""),
  visual_notes: withDefault(string, ""),
  highlights: lenientStrings,
  ideal_customer: withDefault(string, ""),
  pain_point: withDefault(string, ""),
  customer_need: withDefault(string, ""),
});
export type ProductAnalysis = Infer<typeof analysisDecoder>;

const uploadDecoder = object({
  id: string,
  source: string, // gallery | camera | link
  status: string, // stored | analyzed | failed
  original_filename: nullable(string),
  content_type: nullable(string),
  size_bytes: nullable(number),
  source_url: nullable(string),
  analysis: nullable((v, p) => {
    record(unknown)(v, p); // must at least be an object
    return analysisDecoder(v, p);
  }),
  created_at: string,
  /** The picture is stored on the server: always for gallery / camera, for a link once it was analyzed. */
  has_image: withDefault(boolean, false),
  /** Path of the picture on the server, e.g. /api/v1/upload/<id>/image. Needs the access token. */
  image_url: nullable(string),
});
export type Upload = Infer<typeof uploadDecoder>;

export interface PickedImage {
  uri: string;
  name: string;
  mimeType: string;
}

export interface PickImageOptions {
  source?: "gallery" | "camera";
  /** The photo shows a person... */
  containsPerson?: boolean;
  /** ...and the user confirmed they have that person's permission. */
  personConsent?: boolean;
}

/** POST /upload/pick-image (multipart). JPEG, PNG or WebP, up to UPLOAD_MAX_MB. */
export function pickImage(image: PickedImage, options: PickImageOptions = {}) {
  const form = new FormData();
  // React Native's FormData takes a { uri, name, type } descriptor in place of a Blob
  form.append("file", { uri: image.uri, name: image.name, type: image.mimeType } as unknown as Blob);
  form.append("source", options.source ?? "gallery");
  form.append("contains_person", String(options.containsPerson ?? false));
  form.append("person_consent", String(options.personConsent ?? false));
  return request("/upload/pick-image", uploadDecoder, { method: "POST", form, timeoutMs: 60_000 });
}

/** POST /upload/paste: stores the most recent copied link. */
export const pasteLink = (url: string) =>
  request("/upload/paste", uploadDecoder, { method: "POST", json: { url: url.trim() } });

/** POST /upload/analyze: analyzes `uploadId`, or the latest pasted link when omitted. */
export const analyze = (uploadId?: string) =>
  request("/upload/analyze", uploadDecoder, {
    method: "POST",
    json: uploadId ? { upload_id: uploadId } : undefined,
    timeoutMs: ANALYZE_TIMEOUT_MS,
  });

export type UploadKind = "image" | "link";

export interface ListUploadsOptions {
  /** image = gallery + camera uploads, link = pasted links. Both when omitted. */
  kind?: UploadKind;
  /** Only uploads whose picture is stored. */
  hasImage?: boolean;
  limit?: number; // 1..50, server default 20
  offset?: number;
}

/** GET /upload/: the user's uploads, newest first. */
export function listUploads(options: ListUploadsOptions = {}) {
  const query = [
    options.kind && `kind=${options.kind}`,
    options.hasImage && "has_image=true",
    options.limit !== undefined && `limit=${options.limit}`,
    options.offset !== undefined && `offset=${options.offset}`,
  ].filter(Boolean);

  return request(`/upload/${query.length ? `?${query.join("&")}` : ""}`, array(uploadDecoder));
}

/** GET /upload/{id} */
export const getUpload = (id: string) => request(`/upload/${id}`, uploadDecoder);

export interface RemoteImage {
  uri: string;
  headers: { Authorization: string };
}

/**
 * What <Image source={...} /> needs to show a stored picture: GET /upload/{id}/image is private, so the
 * request carries the access token. Null when there is no picture or nobody is signed in.
 */
export async function imageSource(imageUrl: string | null): Promise<RemoteImage | null> {
  if (!imageUrl) return null;

  const token = await getValidAccessToken();
  if (!token) return null;

  return { uri: `${API_BASE_URL}${imageUrl}`, headers: { Authorization: `Bearer ${token}` } };
}
