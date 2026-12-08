import { request } from "./client";
import { ANALYZE_TIMEOUT_MS } from "./config";
import { type Infer, lenientStrings, nullable, number, object, record, string, unknown, withDefault } from "./decode";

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
