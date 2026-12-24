import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as WebBrowser from 'expo-web-browser';
import { AppState, Platform } from 'react-native';

import { getNotifPermission } from '@/lib/notify';

import * as authApi from './auth';
import * as brandKitApi from './brandKit';
import type { BrandKit } from './brandKit';
import { ApiError } from './errors';
import * as jobsApi from './jobs';
import * as libraryApi from './library';
import * as notificationsApi from './notifications';
import * as plansApi from './plans';
import * as preferencesApi from './preferences';
import * as productsApi from './products';
import { queryClient } from './query';
import * as reportsApi from './reports';
import * as templatesApi from './templates';
import { tokenStore } from './tokens';
import * as uploadApi from './upload';
import * as writeApi from './write';
import type { Api, BrandInfo, JobStatus, Palette, StoredProduct } from './types';
import { ServerError } from './types';

// The live backend: every call goes through the typed endpoint modules in this folder,
// which talk to the FastAPI app.

const KEYS = {
  products: 'replix.products.v1',
  pushToken: 'replix.pushToken.v1',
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

// ---------- Stripe checkout ----------

async function openCheckout(start: () => Promise<plansApi.Checkout>): Promise<boolean> {
  const checkout = await start();
  if (!checkout.checkout_url) throw new Error('The payment page did not open. Please try again.');
  await WebBrowser.openBrowserAsync(checkout.checkout_url);
  return true;
}

const mimeOf = (uri: string) => (/\.png($|\?)/i.test(uri) ? 'image/png' : /\.webp($|\?)/i.test(uri) ? 'image/webp' : 'image/jpeg');
const nameOf = (uri: string) => decodeURIComponent(uri.split('?')[0].split('/').pop() || 'photo.jpg');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The screens react to error codes ('no_credits', 'plan_required'), so hand them on. */
async function coded<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (e) {
    if (e instanceof ApiError && e.code) throw new ServerError(e.userMessage, e.code, e.status);
    throw e;
  }
}

const refreshCredits = () => void queryClient.invalidateQueries({ queryKey: ['credits'] });

// ---------- products: saved on the server, cached on the phone ----------

async function uploadPhoto(uri: string) {
  return uploadApi.pickImage({ uri, name: nameOf(uri), mimeType: mimeOf(uri) }, { source: 'gallery' });
}

const readProducts = async (): Promise<StoredProduct[]> => {
  const list = await readJson<StoredProduct[]>(KEYS.products, []);
  return Array.isArray(list) ? list.filter((p) => p && typeof p.id === 'string' && typeof p.uri === 'string') : [];
};
const writeProducts = (list: StoredProduct[]) => AsyncStorage.setItem(KEYS.products, JSON.stringify(list));

// One change to the cache at a time, so two saves never create the same product twice.
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(work: () => Promise<T>): Promise<T> {
  const next = queue.then(work, work);
  queue = next.catch(() => {});
  return next;
}

async function createOnServer(p: StoredProduct): Promise<StoredProduct> {
  const uploadId = p.uploadId ?? (await uploadPhoto(p.uri)).id;
  const saved = await productsApi.createProduct({
    upload_id: uploadId,
    name: p.name.trim().slice(0, 80) || undefined,
    description: p.desc.slice(0, 500) || undefined,
    price: p.price?.slice(0, 20),
  });
  return { ...p, uploadId, serverId: saved.id };
}

/** The server id of a product on the phone, saving it there first if needed. */
const serverProductId = (product: { id: string; name: string; imageUrl: string }) =>
  locked(async () => {
    const list = await readProducts();
    const known = list.find((p) => p.id === product.id);
    if (known?.serverId) return known.serverId;
    if (!known && UUID.test(product.id)) return product.id;
    if (!known && !product.imageUrl) throw new Error('Add a photo of this product first.');
    const saved = await createOnServer(known ?? { id: product.id, name: product.name, desc: '', uri: product.imageUrl, photos: 1, used: 0 });
    await writeProducts([saved, ...list.filter((p) => p.id !== product.id)]);
    return saved.serverId!;
  });

// ---------- jobs ----------

const toStatus = (j: jobsApi.Job): JobStatus => ({
  id: j.id,
  status: j.status,
  progress: j.progress,
  refunded: j.refunded,
  error: j.error,
  outputs: j.outputs.map((o) => ({ id: o.id, image: o.image_url ?? undefined, video: o.video_url ?? undefined })),
  ...(j.review
    ? {
        review: {
          frames: j.review.frames,
          shots: j.review.shots.map((s) => ({ beat: s.beat, frame: s.frame ?? '', motion: s.motion })),
          redosLeft: j.review.redos_left,
          issues: j.review.issues,
          sound: j.review.sound ?? undefined,
        },
      }
    : {}),
});

export const live: Api = {
  profile: {
    async get() {
      const me = await authApi.getMe();
      return { name: `${me.first_name} ${me.last_name}`.trim() || me.username, avatarUrl: null };
    },
    async setName(name) {
      const [first, ...rest] = name.trim().split(/\s+/);
      // the server keeps both names and refuses an empty one
      if (!rest.length) throw new Error('Enter your first and last name.');
      await authApi.updateMe({ first_name: first.slice(0, 50), last_name: rest.join(' ').slice(0, 50) });
    },
  },

  account: {
    async remove() {
      await preferencesApi.deleteAccount();
      await AsyncStorage.multiRemove([KEYS.products, KEYS.pushToken]);
      await tokenStore.clear();
    },
  },

  reports: {
    async create(r) {
      await reportsApi.createReport({
        output_id: r.outputId && UUID.test(r.outputId) ? r.outputId : undefined,
        kind: r.kind,
        reason: r.reason.slice(0, 500),
      });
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

  templates: {
    async list() {
      return (await templatesApi.listTemplates()).templates;
    },
  },

  products: {
    list: () =>
      locked(async () => {
        const cached = await readProducts();
        const unsaved = cached.filter((p) => !p.serverId);
        if (!(await tokenStore.hasSession())) return unsaved;
        try {
          const { products } = await productsApi.listProducts();
          const saved = products.map((s): StoredProduct => {
            const local = cached.find((p) => p.serverId === s.id);
            return {
              id: local?.id ?? s.id,
              serverId: s.id,
              uploadId: s.upload_id ?? undefined,
              name: s.name,
              desc: s.description,
              price: s.price ?? undefined,
              uri: s.image_url ?? local?.uri ?? '',
              photos: s.photos,
              used: s.used,
            };
          });
          const list = [...unsaved, ...saved];
          await writeProducts(list);
          return list;
        } catch {
          return cached; // offline: show what the phone has
        }
      }),
    // Keeps the cache, saves new products (once their photo is uploaded) and sends name changes.
    save: (list) =>
      locked(async () => {
        const cached = new Map((await readProducts()).map((p) => [p.id, p]));
        const signedIn = await tokenStore.hasSession();
        const next: StoredProduct[] = [];
        for (const p of list) {
          const before = cached.get(p.id);
          let item: StoredProduct = { ...p, serverId: before?.serverId };
          try {
            if (signedIn && !item.serverId && item.uploadId) item = await createOnServer(item);
            else if (signedIn && item.serverId && before && (before.name !== p.name || before.desc !== p.desc)) {
              await productsApi.updateProduct(item.serverId, { name: p.name.trim().slice(0, 80) || undefined, description: p.desc.slice(0, 500) });
            }
          } catch {
            // Tried again on the next save, or when the product is used.
            if (item.serverId && before) item = { ...item, name: before.name, desc: before.desc };
          }
          next.push(item);
        }
        await writeProducts(next);
      }),
    remove: (id) =>
      locked(async () => {
        const list = await readProducts();
        const item = list.find((p) => p.id === id);
        if (item?.serverId) await productsApi.deleteProduct(item.serverId);
        await writeProducts(list.filter((p) => p.id !== id));
      }),
    async guess(photoUri) {
      const upload = await uploadPhoto(photoUri);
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

  library: {
    async list() {
      const items: libraryApi.LibraryItem[] = [];
      // newest first; 300 is plenty for one screen
      for (let offset = 0; offset < 300; offset += 100) {
        const page = await libraryApi.listLibrary(offset);
        items.push(...page.items);
        if (items.length >= page.total || !page.items.length) break;
      }
      return items.map((i) => ({
        id: i.id, jobId: i.job_id, kind: i.kind, studio: i.studio, title: i.title,
        image: i.image_url, video: i.video_url, aspect: i.aspect, createdAt: i.created_at,
      }));
    },
    async remove(ids) {
      const real = ids.filter((id) => UUID.test(id));
      for (let i = 0; i < real.length; i += 100) await libraryApi.deleteLibrary(real.slice(i, i + 100));
    },
  },

  jobs: {
    async start(req) {
      const product_id = await coded(serverProductId(req.product));
      const made = await coded(
        jobsApi.createJob({
          studio: req.studio,
          kind: req.kind,
          product_id,
          aspect: req.aspect,
          count: req.count,
          seconds: req.seconds,
          note: req.note?.slice(0, 500),
          inputs: req.inputs,
          brand_kit_id: req.brandKitId,
          show_logo: req.showLogo,
        }),
      );
      refreshCredits();
      return { jobId: made.job_id, cost: made.cost };
    },
    run: (id) => jobsApi.runJob(id),
    async get(id) {
      const job = await jobsApi.getJob(id);
      if (job.status === 'failed') refreshCredits();
      return toStatus(job);
    },
    async cancel(id) {
      const result = await coded(jobsApi.cancelJob(id));
      refreshCredits();
      return result;
    },
    async concept(id, a) {
      // the server's length limits for the sound fields
      const body = a.action === 'sound' ? { ...a, voiceover: a.voiceover.slice(0, 500), music: a.music.slice(0, 100), tagline: a.tagline?.slice(0, 100) } : a;
      await coded(jobsApi.conceptAction(id, body));
    },
    async cutout(productId) {
      const local = (await readProducts()).find((p) => p.id === productId);
      const serverId = await coded(serverProductId({ id: productId, name: local?.name ?? '', imageUrl: local?.uri ?? '' }));
      const made = await coded(jobsApi.cutout(serverId));
      refreshCredits();
      void queryClient.invalidateQueries({ queryKey: ['library'] });
      return { imageUrl: made.image_url, path: made.output_id, cost: made.cost };
    },
    async write(field, product) {
      return (await coded(writeApi.writeText({ field, product_name: product.name.slice(0, 80), product_description: product.desc.slice(0, 500) }))).text;
    },
    watch: () => () => {}, // FastAPI has no push channel for jobs: hooks/useJob polls
  },

  notifications: {
    async prefs() {
      const server = await preferencesApi.getPreferences();
      const types = server.notification_types;
      return server.notifications_enabled ? types : { video: false, ready: false, failed: false, low: false, billing: false, marketing: false };
    },
    async setPrefs(p) {
      const server = await preferencesApi.getPreferences();
      const current = server.notifications_enabled
        ? server.notification_types
        : { video: false, ready: false, failed: false, low: false, billing: false, marketing: false };
      const next = { ...current, ...p };
      await preferencesApi.setNotificationTypes({ ...next, notifications_enabled: Object.values(next).some(Boolean) });
      return next;
    },
    // The phone's Expo push token. Needs a real device, permission, and the EAS project id in app.json.
    async register() {
      if (Platform.OS === 'web' || !Device.isDevice || (await getNotifPermission()) !== 'granted') return;
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) return;
      const Notifications = await import('expo-notifications');
      const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
      await notificationsApi.registerToken(data, Platform.OS === 'ios' ? 'ios' : 'android');
      await AsyncStorage.setItem(KEYS.pushToken, data);
    },
    async unregister() {
      const token = await AsyncStorage.getItem(KEYS.pushToken);
      if (!token) return;
      await AsyncStorage.removeItem(KEYS.pushToken);
      await notificationsApi.removeToken(token);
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
