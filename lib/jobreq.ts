// Builds the server's job request from what a studio screen picked (live mode).
// The server is the website's own generation code: ids match the web catalog with a prefix
// (photo looks "pt_", Shorts "short_", UGC "ugc_", pieces "scene_" / "prop_" / "style_" / "character_").
import type { JobRequest } from '@/lib/api/types';

export type JobDraft = Omit<JobRequest, 'product' | 'cost'>;
type Item = { id: string; name: string };

const ratios: Record<string, JobRequest['aspect']> = { Square: '1:1', Portrait: '4:5', Story: '9:16', Wide: '16:9' };

// 'Square' / 'Feed 4:5' / '9:16' -> '1:1' / '4:5' / '9:16'
export function aspectOf(size: string | null | undefined, fallback: JobRequest['aspect'] = '4:5'): JobRequest['aspect'] {
  if (!size) return fallback;
  if (ratios[size]) return ratios[size];
  const m = size.match(/(1:1|4:5|9:16|16:9)/);
  return (m?.[1] as JobRequest['aspect']) ?? fallback;
}

// A built-in catalog picture, as a "piece" (Photoshoot piece by piece).
export const piece = (kind: 'scene' | 'prop' | 'style' | 'character', x: Item) => ({ id: `${kind}_${x.id}`, kind, name: x.name, imageUrl: '' });
// A built-in catalog picture where the web takes an upload (UGC, Concept, Shorts "your own").
export const builtIn = (kind: 'scene' | 'character', x: Item) => ({ name: x.name, pieceId: `${kind}_${x.id}` });

export const seconds = (len: string | null) => (len ? parseInt(len, 10) : undefined);
