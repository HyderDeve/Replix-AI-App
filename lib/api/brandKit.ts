import { request } from "./client";
import {
  type Infer,
  array,
  boolean,
  literal,
  nullable,
  number,
  object,
  string,
  withDefault,
} from "./decode";
import { ApiError } from "./errors";

const assetFields = { url: nullable(string), upload_id: nullable(string) };

const logoDecoder = object({
  ...assetFields,
  kind: literal("logo", "watermark"),
  placement: nullable(literal("top-left", "top-right", "bottom-left", "bottom-right", "center")),
  opacity: number,
});

const productDecoder = object({
  ...assetFields,
  kind: literal("product", "packaging"),
  label: nullable(string),
  notes: nullable(string),
});

const paletteDecoder = object({
  primary: nullable(string),
  secondary: nullable(string),
  accent: nullable(string),
  background: nullable(string),
  text: nullable(string),
  extras: withDefault(array(string), []),
});

const typographyDecoder = object({
  heading_font: nullable(string),
  body_font: nullable(string),
  caption_font: nullable(string),
  caption_case: nullable(literal("sentence", "title", "uppercase", "lowercase")),
});

const styleDecoder = object({
  visual_mood: withDefault(array(string), []),
  photography_style: nullable(string),
  lighting: nullable(string),
  music_mood: nullable(string),
  voiceover_style: nullable(string),
  sound_effects: nullable(boolean),
});

const toneDecoder = object({
  tone_tags: withDefault(array(string), []),
  tone: nullable(string),
  audience: nullable(string),
  dos: withDefault(array(string), []),
  donts: withDefault(array(string), []),
  banned_words: withDefault(array(string), []),
  usage_rules: withDefault(array(string), []),
});

const brandKitDecoder = object({
  id: string,
  name: string,
  website: nullable(string),
  is_active: boolean,
  logos_watermarks: array(logoDecoder),
  color_palette: paletteDecoder,
  typography: typographyDecoder,
  product_references: array(productDecoder),
  visual_audio_style: styleDecoder,
  tone_of_voice: toneDecoder,
});
export type BrandKit = Infer<typeof brandKitDecoder>;

/** Request bodies: every image is either a public `url` or the id of one of the user's uploads. */
type AssetRef = { url: string; upload_id?: never } | { upload_id: string; url?: never };

export interface BrandKitInput {
  name: string;
  website?: string;
  logos_watermarks?: (AssetRef & { kind?: "logo" | "watermark"; placement?: string; opacity?: number })[];
  color_palette?: Partial<Omit<Infer<typeof paletteDecoder>, "extras">> & { extras?: string[] };
  typography?: Partial<Infer<typeof typographyDecoder>>;
  product_references?: (AssetRef & { kind?: "product" | "packaging"; label?: string; notes?: string })[];
  visual_audio_style?: Partial<Infer<typeof styleDecoder>>;
  tone_of_voice?: Partial<Infer<typeof toneDecoder>>;
}

/** PATCH body: a section you send replaces the old one; sections you leave out stay as they are. */
export type BrandKitPatch = Partial<BrandKitInput>;

/** POST /brand-kit/: the new kit becomes the active one. */
export const createBrandKit = (input: BrandKitInput) =>
  request("/brand-kit/", brandKitDecoder, { method: "POST", json: input });

/** POST /brand-kit/extract: build a kit from the brand's website. */
export const extractBrandKit = (website: string) =>
  request("/brand-kit/extract", brandKitDecoder, { method: "POST", json: { website: website.trim() }, timeoutMs: 60_000 });

/** GET /brand-kit/all: every kit, oldest first. */
export const listBrandKits = () => request("/brand-kit/all", array(brandKitDecoder));

/** GET /brand-kit/: the active kit, or null when the user has none yet (the backend answers 404). */
export async function getActiveBrandKit(): Promise<BrandKit | null> {
  try {
    return await request("/brand-kit/", brandKitDecoder);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** PATCH /brand-kit/ */
export const updateActiveBrandKit = (changes: BrandKitPatch) =>
  request("/brand-kit/", brandKitDecoder, { method: "PATCH", json: changes });

/** PATCH /brand-kit/{id}/activate */
export const activateBrandKit = (id: string) =>
  request(`/brand-kit/${id}/activate`, brandKitDecoder, { method: "PATCH" });

/** DELETE /brand-kit/: deletes the active kit; `active_brand_kit_id` is the one promoted in its place. */
export const deleteActiveBrandKit = () =>
  request("/brand-kit/", object({ message: string, active_brand_kit_id: nullable(string) }), { method: "DELETE" });
