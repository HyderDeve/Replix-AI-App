import { adThemes, characters, photoLooks, scenes as catalogScenes } from '@/constants/catalog';

// Mock data for the front-end build. No backend yet: everything here is fake and local.

export const img = {
  coin: require('../assets/img/home/coin.png'),
  avatar: require('../assets/img/home/avatar.png'),
  toolPhotoBack: require('../assets/img/home/tool-photo-back.jpg'),
  toolPhotoFront: require('../assets/img/home/tool-photo-front.jpg'),
  toolAdBack: require('../assets/img/home/tool-ad-back.jpg'),
  toolAdFront: require('../assets/img/home/tool-ad-front.jpg'),
  toolVideoBack: require('../assets/img/home/tool-video-back.jpg'),
  toolVideoFront: require('../assets/img/home/tool-video-front.jpg'),
  toolUgcBack: require('../assets/img/home/tool-ugc-back.jpg'),
  toolUgcFront: require('../assets/img/home/tool-ugc-front.jpg'),
  recent1: require('../assets/img/home/recent-1.jpg'),
  recent2: require('../assets/img/home/recent-2.jpg'),
  recent3: require('../assets/img/home/recent-3.jpg'),
  recent4: require('../assets/img/home/recent-4.jpg'),
  welcome: require('../assets/img/misc/welcome-bg.jpg'),
  pay1: require('../assets/img/misc/pay-1.jpg'),
  pay2: require('../assets/img/misc/pay-2.jpg'),
  pay3: require('../assets/img/misc/pay-3.jpg'),
  pay4: require('../assets/img/misc/pay-4.jpg'),
  pay5: require('../assets/img/misc/pay-5.jpg'),
  pay6: require('../assets/img/misc/pay-6.jpg'),
  serum: require('../assets/img/misc/product-serum.jpg'),
  firstResult: require('../assets/img/misc/first-result.jpg'),
  adResult: require('../assets/img/misc/ad-result.jpg'),
  templateHero: require('../assets/img/misc/template-hero.jpg'),
  making: require('../assets/img/misc/making.jpg'),
  resultThumb: require('../assets/img/misc/result-thumb.jpg'),
  sample1: require('../assets/img/misc/sample-1.jpg'),
  sample2: require('../assets/img/misc/sample-2.jpg'),
  sample3: require('../assets/img/misc/sample-3.jpg'),
};

export type Template = { id: string; name: string; kind: 'Photo' | 'Ads'; image: any; thumb: any; pro?: boolean; group: string };

// Real photo templates and ad styles from the web app catalog.
const lookGroup: Record<string, string> = {
  'flash-sip': 'With a model', 'golden-skin': 'With a model', 'hold-out': 'With a model', 'morning-commute': 'With a model', 'morning-routine': 'With a model',
  'studio-stride': 'With a model', 'tennis-club': 'With a model', 'track-day': 'With a model', 'trail-dawn': 'With a model',
  'desk-setup': 'Lifestyle', 'dewy-grass': 'Lifestyle', 'ingredient-spread': 'Lifestyle', 'linen-morning': 'Lifestyle', 'palm-shadow': 'Lifestyle', 'sky-high': 'Lifestyle',
};
export const templateGroups = { Photo: ['Studio', 'Lifestyle', 'With a model'], Ads: ['Sell more', 'Build trust'] };
const adGroup: Record<string, string> = { testimonial: 'Build trust', 'before-after': 'Build trust', 'us-vs-them': 'Build trust', stats: 'Build trust', 'problem-solution': 'Build trust' };

export const templates: Template[] = [
  ...photoLooks.map((x, i) => ({ id: x.id, name: x.name, kind: 'Photo' as const, group: lookGroup[x.id] ?? 'Studio', image: x.image, thumb: x.image, pro: i % 4 === 3 })),
  ...adThemes.map((x, i) => ({ id: 'ad-' + x.id, name: x.name, kind: 'Ads' as const, group: adGroup[x.id] ?? 'Sell more', image: x.image, thumb: x.image, pro: i % 4 === 3 })),
];

export const scenes = catalogScenes;

// Onboarding backgrounds: the 4 in Figma screen 7a.
export const onboardingBackgrounds = [
  { id: 'forest-stone', name: 'Forest stone', image: require('../assets/img/misc/bg-forest.jpg') },
  { id: 'lush-grass', name: 'Lush grass', image: require('../assets/img/misc/bg-grass.jpg') },
  { id: 'dark-rock', name: 'Dark rock', image: require('../assets/img/misc/bg-dark-rock.jpg') },
  { id: 'sunset-rocks', name: 'Sunset rocks', image: require('../assets/img/misc/bg-sunset.jpg') },
];

// Ad styles = the web Ad Studio themes.
export const adStyles = adThemes;

export const people = characters.slice(0, 8).map((x, i) => ({ id: x.id, name: x.name, image: x.image, uses: [4, 2, 1, 3, 0, 0, 1, 0][i] }));

export type Product = { id: string; name: string; desc: string; price?: string; photos: number; used: number; image: any; uri?: string; uploadId?: string };

export const seedProducts: Product[] = [
  { id: 'serum', name: 'Body wash', desc: 'Green glass pump bottle of herbal body wash, 250 ml.', price: '$24', photos: 3, used: 12, image: img.serum },
  { id: 'cream', name: 'Running shoes', desc: 'White running shoes with orange soles.', photos: 2, used: 5, image: img.sample2 },
  { id: 'lipoil', name: 'Headphones', desc: 'Sage green wireless over-ear headphones.', photos: 1, used: 3, image: img.sample3 },
  { id: 'gift', name: 'Perfume', desc: 'Glass perfume bottle with a gold cap, 50 ml.', photos: 4, used: 0, image: img.sample1 },
];

// Credit costs: from the READ ME card in Figma ("How Replix works").
export const cost = {
  photo: 2, // per photo, up to 4
  ad: 2, // per version
  removeBg: 1, // per photo
  video: { '5s': 8, '8s': 11, '10s': 13 } as Record<string, number>,
  concept: { '15s': 18, '30s': 30 } as Record<string, number>,
  ugc: { '8s': 15, '15s': 30 } as Record<string, number>,
  redoScene: 1,
};

export const creditPacks = [
  { credits: 20, price: '$9.99' },
  { credits: 50, price: '$22.99', best: false },
  { credits: 100, price: '$39.99', best: true },
];

// Weekly = billed price spread over a week ($29 × 12 / 52, $290 / 52).
export const pro = { monthly: '$29', yearly: '$290', credits: 100, save: '17%', weekMonthly: '$6.69', weekYearly: '$5.58' };

export type Kind = 'photo' | 'ad' | 'video';
// files: links to the real photos / video (live mode), for Save.
export type LibItem = { id: string; kind: Kind; title: string; image: any; date: string; product: string; making?: number; files?: string[] };

export const seedLibrary: LibItem[] = [
  { id: 'l0', kind: 'video', title: 'Concept ad · 15s', image: img.making, date: 'Today', product: 'Body wash', making: 64 },
  { id: 'l1', kind: 'photo', title: 'Photoshoot · Clean studio', image: img.recent3, date: '3 Dec', product: 'Body wash' },
  { id: 'l2', kind: 'video', title: 'UGC creator ad · Review', image: img.recent2, date: '3 Dec', product: 'Body wash' },
  { id: 'l3', kind: 'ad', title: 'Ad · Showcase style', image: img.adResult, date: '3 Dec', product: 'Body wash' },
  { id: 'l4', kind: 'photo', title: 'Photoshoot · Marble', image: img.recent1, date: '2 Dec', product: 'Headphones' },
  { id: 'l5', kind: 'ad', title: 'Ad · Offer / Sale', image: require('../assets/img/home/tpl-sale-3.jpg'), date: '2 Dec', product: 'Running shoes' },
  { id: 'l6', kind: 'photo', title: 'Photoshoot · Sunroom', image: img.recent4, date: '1 Dec', product: 'Body wash' },
  { id: 'l7', kind: 'video', title: 'Product video · Slow pan', image: img.firstResult, date: '1 Dec', product: 'Body wash' },
  { id: 'l8', kind: 'photo', title: 'Photoshoot · Beach', image: img.sample1, date: '30 Nov', product: 'Perfume' },
];

export const story = [
  { t: '0–4s', text: 'Morning chaos: kids, alarms, cereal.' },
  { t: '4–8s', text: 'She grabs the serum on her way out.' },
  { t: '8–12s', text: 'One drop. Fresh face in the mirror.' },
  { t: '12–15s', text: 'Bottle close-up: Glow that lasts.' },
];
