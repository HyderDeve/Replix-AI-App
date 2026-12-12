import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { AppState } from 'react-native';

import * as authApi from './auth';
import * as brandKitApi from './brandKit';
import type { BrandKit } from './brandKit';
import * as plansApi from './plans';
import * as preferencesApi from './preferences';
import { tokenStore } from './tokens';
import * as uploadApi from './upload';
import type { Api, BrandInfo, NotificationPrefs, Palette, StoredProduct } from './types';
import { NotReadyError } from './types';

// The live backend: every call goes through the typed endpoint modules in this folder
// (auth, plans, upload, brandKit, preferences), which talk to the FastAPI app. What FastAPI doesn't
// have routes for yet (generation jobs, library, templates) throws NotReadyError, and those parts
// of the app stay on sample data (lib/api/config.ts).

const KEYS = {
  name: (userId: string) => `replix.profileName.${userId}`,
  reports: 'replix.reports.v1',
  products: 'replix.products.v1',
  notifPrefs: 'replix.notifPrefs.v1',
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// ---------- brand kit <-> what the screens show ----------

const SLOTS = ['primary', 'secondary', 'accent', 'background', 'text'] as const;

export const emptyPalette = (): Palette => ({ primary: null, secondary: null, accent: null, background: null, text: null, extras: [] });

/** Every colour the kit has, in slot order, for the swatches. */
export const paletteColors = (p: Palette): string[] => [...SLOTS.map((s) => p[s]).filter((x): x is string => !!x), ...p.extras];

function toBrandInfo(kit: BrandKit): BrandInfo {
  const logo = kit.logos_watermarks.find((l) => l.kind === 'logo' && l.url) ?? kit.logos_watermarks.find((l) => l.url);
  const { heading_font, body_font } = kit.typography;
  const palette: Palette = { ...kit.color_palette, extras: kit.color_palette.extras };
  return {
    id: kit.id,
    name: kit.name,
    website: kit.website,
    colors: paletteColors(palette),
    palette,
    fonts: heading_font || body_font ? { heading: heading_font ?? body_font ?? 'Inter', body: body_font ?? heading_font ?? 'Inter' } : null,
    toneTags: kit.tone_of_voice.tone_tags,
    about: kit.tone_of_voice.audience ?? kit.tone_of_voice.tone,
    logo: logo?.url ?? null,
    isDefault: kit.is_active,
  };
}

// ---------- notifications ----------

const NOTIF_DEFAULT: NotificationPrefs = { video: true, ready: true, failed: true, low: true, billing: true, marketing: false };
const NOTIF_OFF: NotificationPrefs = { video: false, ready: false, failed: false, low: false, billing: false, marketing: false };

// ---------- Stripe checkout ----------

async function openCheckout(start: () => Promise<plansApi.Checkout>): Promise<boolean> {
  const checkout = await start();
  if (!checkout.checkout_url) throw new Error('The payment page did not open. Please try again.');
  await WebBrowser.openBrowserAsync(checkout.checkout_url);
  return true;
}

const mimeOf = (uri: string) => (/\.png($|\?)/i.test(uri) ? 'image/png' : /\.webp($|\?)/i.test(uri) ? 'image/webp' : 'image/jpeg');
const nameOf = (uri: string) => decodeURIComponent(uri.split('?')[0].split('/').pop() || 'photo.jpg');

const notReady = (what: string) => () => Promise.reject(new NotReadyError(what));

export const live: Api = {
  profile: {
    async get() {
      const me = await authApi.getMe();
      const edited = await AsyncStorage.getItem(KEYS.name(me.id));
      const full = `${me.first_name} ${me.last_name}`.trim();
      return { name: edited || full || me.username, avatarUrl: null };
    },
    async setName(name) {
      const me = await authApi.getMe();
      await AsyncStorage.setItem(KEYS.name(me.id), name.trim());
    },
  },

  account: {
    async remove() {
      await preferencesApi.deleteAccount();
      await tokenStore.clear();
    },
  },

  reports: {
    async create(r) {
      const list = await readJson<unknown[]>(KEYS.reports, []);
      list.push({ ...r, at: new Date().toISOString() });
      await AsyncStorage.setItem(KEYS.reports, JSON.stringify(list.slice(-50)));
    },
  },

  credits: {
    async get() {
      const s = await plansApi.getSubscription();
      return {
        credits: s.credits_remaining,
        plan: s.plan_slug === 'free' ? 'free' : 'pro',
        planSlug: s.plan_slug,
        planName: s.plan_name,
        periodEnd: s.current_period_end,
        creditsLimit: s.credits_limit,
        paysOnWeb: false,
      };
    },
    watch(cb) {
      const sub = AppState.addEventListener('change', (state) => state === 'active' && cb());
      return () => sub.remove();
    },
  },

  templates: { list: notReady('Templates') },

  products: {
    async list() {
      const list = await readJson<StoredProduct[]>(KEYS.products, []);
      return Array.isArray(list) ? list.filter((p) => p && typeof p.id === 'string' && typeof p.uri === 'string') : [];
    },
    async save(list) {
      await AsyncStorage.setItem(KEYS.products, JSON.stringify(list));
    },
    async guess(photoUri) {
      const upload = await uploadApi.pickImage({ uri: photoUri, name: nameOf(photoUri), mimeType: mimeOf(photoUri) }, { source: 'gallery' });
      let analysed = upload;
      try {
        analysed = await uploadApi.analyze(upload.id);
      } catch {
        // The photo is stored either way; only the guessed name and description are missing.
      }
      const a = analysed.analysis;
      const type = a?.product_type?.trim();
      const desc = (a?.visual_notes || a?.selling_angle || '').trim();
      return {
        uploadId: upload.id,
        name: type && type.toLowerCase() !== 'product' ? type : '',
        desc: desc.length > 240 ? desc.slice(0, 237).trimEnd() + '…' : desc,
      };
    },
  },

  brand: {
    async list() {
      return (await brandKitApi.listBrandKits()).map(toBrandInfo);
    },
    async create({ name, website }) {
      return toBrandInfo(await brandKitApi.createBrandKit({ name, website: website?.trim() || undefined }));
    },
    async scan(url) {
      return toBrandInfo(await brandKitApi.extractBrandKit(url));
    },
    async setDefault(id) {
      return toBrandInfo(await brandKitApi.activateBrandKit(id));
    },
    // FastAPI edits "the active kit", so the kit being edited is made active first.
    async update(id, patch) {
      let kit = await brandKitApi.getActiveBrandKit();
      if (!kit || kit.id !== id) kit = await brandKitApi.activateBrandKit(id);
      const changes: brandKitApi.BrandKitPatch = {};
      if (patch.name !== undefined) changes.name = patch.name.trim();
      if (patch.website !== undefined) changes.website = patch.website.trim();
      if (patch.palette) changes.color_palette = patch.palette;
      if (patch.fonts) changes.typography = { ...kit.typography, heading_font: patch.fonts.heading, body_font: patch.fonts.body };
      if (patch.toneTags !== undefined || patch.about !== undefined) {
        changes.tone_of_voice = {
          ...kit.tone_of_voice,
          tone_tags: patch.toneTags ?? kit.tone_of_voice.tone_tags,
          audience: patch.about ?? kit.tone_of_voice.audience,
        };
      }
      return toBrandInfo(await brandKitApi.updateActiveBrandKit(changes));
    },
    async remove() {
      await brandKitApi.deleteActiveBrandKit();
    },
  },

  library: { list: notReady('The library'), remove: notReady('The library') },

  jobs: {
    start: notReady('Making photos and videos'),
    run: notReady('Making photos and videos'),
    get: notReady('Making photos and videos'),
    cancel: notReady('Making photos and videos'),
    concept: notReady('Concept ads'),
    cutout: notReady('Remove background'),
    watch: () => () => {},
  },

  notifications: {
    async prefs() {
      const server = await preferencesApi.getPreferences();
      if (!server.notifications_enabled) return { ...NOTIF_OFF };
      return { ...NOTIF_DEFAULT, ...(await readJson<Partial<NotificationPrefs>>(KEYS.notifPrefs, {})) };
    },
    async setPrefs(p) {
      const server = await preferencesApi.getPreferences();
      const saved = await readJson<Partial<NotificationPrefs>>(KEYS.notifPrefs, {});
      const base: NotificationPrefs = server.notifications_enabled ? { ...NOTIF_DEFAULT, ...saved } : { ...NOTIF_OFF };
      const next: NotificationPrefs = { ...base, ...p };
      await AsyncStorage.setItem(KEYS.notifPrefs, JSON.stringify(next));
      const enabled = Object.values(next).some(Boolean);
      if (enabled !== server.notifications_enabled) await preferencesApi.setNotifications(enabled);
      return next;
    },
  },

  purchases: {
    subscribe: (slug) => openCheckout(() => plansApi.selectPlan(slug)),
    buyCredits: (credits) => openCheckout(() => plansApi.buyCreditPack(credits)),
    manage: async () => {
      await openCheckout(() => plansApi.openBillingPortal());
    },
  },
};
