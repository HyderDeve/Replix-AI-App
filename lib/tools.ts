import { router } from 'expo-router';

import { Plan } from '@/hooks/useStore';

export type ToolKey = 'photoshoot' | 'ad' | 'video' | 'concept' | 'ugc' | 'removebg' | 'batch';

export const toolInfo: Record<ToolKey, { name: string; sub: string; route: string; pro: boolean; group: 'Photo' | 'Ads' | 'Videos' }> = {
  photoshoot: { name: 'Photoshoot', sub: 'Studio photos in any scene', route: '/create/photoshoot', pro: false, group: 'Photo' },
  removebg: { name: 'Remove background', sub: 'Clean cut-out PNG · 1 credit', route: '/create/remove-bg', pro: false, group: 'Photo' },
  batch: { name: 'Batch photoshoot', sub: 'Several products, one style', route: '/create/batch', pro: true, group: 'Photo' },
  ad: { name: 'Ad from a photo', sub: 'Ready-to-post ad with your words', route: '/create/ad', pro: false, group: 'Ads' },
  video: { name: 'Product video', sub: '5–10 sec product motion', route: '/create/video', pro: true, group: 'Videos' },
  concept: { name: 'Concept ad', sub: 'A TV-style story ad', route: '/create/concept', pro: true, group: 'Videos' },
  ugc: { name: 'UGC creator ad', sub: 'A creator presents it', route: '/create/ugc', pro: true, group: 'Videos' },
};

// Pro tools on the free plan open the paywall instead.
export function openTool(key: ToolKey, plan: Plan) {
  const t = toolInfo[key];
  if (t.pro && plan === 'free') router.push('/paywall');
  else router.push((t.route + (t.route.includes('?') ? '&' : '?') + 'fresh=1') as never);
}
