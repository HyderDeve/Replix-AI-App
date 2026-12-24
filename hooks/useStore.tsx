import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { say } from '@/components/ui';
import { LibItem, Product, seedLibrary, seedProducts, Template, templates as seedTemplates } from '@/constants/data';
import { dark, light, Palette } from '@/constants/theme';
import { useSession } from '@/hooks/useSession';
import { resolveAreaModes } from '@/lib/api/config';
import { live } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';
import type { Area, BrandInfo, CreditsInfo, JobStatus, Mode, Session, StoredProduct } from '@/lib/api/types';
import type { JobDraft } from '@/lib/jobreq';

export type Plan = 'trial' | 'free' | 'pro';

// Dev only: switch every screen between its states in the browser.
// On web you can also start a page in a state with ?view=empty|loading|error&credits=low|out
export type DevView = 'filled' | 'empty' | 'loading' | 'error';
export type DevCredits = 'normal' | 'low' | 'out';
const devCreditValue: Record<DevCredits, number> = { normal: 300, low: 6, out: 0 };
const query = Platform.OS === 'web' && typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
const startView = (['empty', 'loading', 'error'].includes(query?.get('view') ?? '') ? query!.get('view') : 'filled') as DevView;
const startCredits = (['low', 'out'].includes(query?.get('credits') ?? '') ? query!.get('credits') : 'normal') as DevCredits;
// Below this the app warns you and points to Pro / credit packs.
export const LOW_CREDITS = 20;
export type Appearance = 'light' | 'dark' | 'auto';

// Mock or live backend, per part of the app. Default per area in lib/api/config.ts, changed with
// EXPO_PUBLIC_API_MODE (or ?api=mock|live on web).
const modeSetting = query?.get('api') === 'mock' ? 'all-mock' : query?.get('api') === 'live' ? 'all-live' : process.env.EXPO_PUBLIC_API_MODE;
const startModes: Record<Area, Mode> = resolveAreaModes(modeSetting);

// Sample brand for mock mode (Brand kit tab).
export const mockBrand: BrandInfo = {
  id: 'mock',
  name: 'Glow Co.',
  website: 'glowco.com',
  colors: ['#FFAA01', '#FFFDFB', '#0A0B00', '#333333'],
  fonts: { heading: 'Archivo', body: 'Inter Tight' },
  palette: { primary: '#FFAA01', secondary: '#FFFDFB', accent: '#0A0B00', background: '#333333', text: null, extras: [] },
  toneTags: ['Premium', 'Friendly'],
  about: 'Clean skincare for busy people. Vitamin C serums and creams that work in 2 weeks. Audience: women 25–40 who want simple routines.',
  logo: null,
  isDefault: true,
};

const fail = (e: unknown) => say("That didn't work", e instanceof Error ? e.message : String(e));

// What the user is making right now. Filled step by step, read by the "making" and result screens.
export type Job = {
  tool: 'photoshoot' | 'ad' | 'video' | 'concept' | 'ugc' | 'removebg' | 'batch';
  label: string;
  credits: number;
  count?: number;
  detail?: string;
  phase?: 'stills' | 'video'; // Concept ads: first the stills (checked by you), then the video
  preview?: number; // sample video shown on the result screen (test build)
  prompt?: string; // anything the person typed (script, idea, ad words), checked before credits are spent
  // Live mode: what the server is asked to make (the studio fills it in; the product is added in gen.ts),
  // the server's job id once started, and its results once done.
  request?: JobDraft;
  jobId?: string;
  // Batch photoshoot: the products to shoot (one job each) and the jobs started for them.
  products?: string[];
  jobIds?: string[];
  outputs?: JobStatus['outputs'];
};

export type PlanInfo = Pick<CreditsInfo, 'planSlug' | 'planName' | 'periodEnd' | 'creditsLimit'> | null;

type State = {
  plan: Plan;
  setPlan: (p: Plan) => void;
  // Live: Pro is paid on the website (Stripe), so the app doesn't sell it again.
  paysOnWeb: boolean;
  setPaysOnWeb: (v: boolean) => void;
  // Live: the backend's own plan (Starter, Pro, Scale ...) and when it renews.
  planInfo: PlanInfo;
  setPlanInfo: (p: PlanInfo) => void;
  credits: number;
  addCredits: (n: number) => void;
  spend: (n: number) => boolean;
  signedIn: boolean;
  setSignedIn: (v: boolean) => void;
  appearance: Appearance;
  setAppearance: (a: Appearance) => void;
  c: Palette;
  isDark: boolean;
  products: Product[];
  addProduct: (p: Product) => void;
  removeProduct: (id: string) => void;
  productId: string | null;
  setProductId: (id: string | null) => void;
  hasProduct: boolean;
  product: Product;
  library: LibItem[];
  addToLibrary: (items: LibItem[]) => void;
  // Live: the whole Library as the server has it.
  replaceLibrary: (items: LibItem[]) => void;
  removeFromLibrary: (ids: string[]) => void;
  brandKit: boolean;
  setBrandKit: (v: boolean) => void;
  askedNotifications: boolean;
  setAskedNotifications: (v: boolean) => void;
  job: Job | null;
  setJob: (j: Job | null) => void;
  saves: number;
  countSave: () => number;
  person: string | null;
  setPerson: (id: string | null) => void;
  devView: DevView;
  setDevView: (v: DevView) => void;
  devCredits: DevCredits;
  setDevCredits: (v: DevCredits) => void;
  notifPrefs: NotifPrefs;
  setNotifPref: (k: keyof NotifPrefs, v: boolean) => void;
  // Backend switch and what the live backend fills in (see src/api/sync.tsx).
  apiMode: Record<Area, Mode>;
  setApiMode: (a: Area, m: Mode) => void;
  isLive: (a: Area) => boolean;
  session: Session | null;
  setSession: (s: Session | null) => void;
  setCredits: (n: number) => void;
  setProducts: (p: Product[]) => void;
  templates: Template[];
  setTemplates: (t: Template[]) => void;
  brands: BrandInfo[];
  setBrands: (b: BrandInfo[]) => void;
  brand: BrandInfo | null;
  // Live: the brand kits are still being fetched.
  brandLoading: boolean;
  setBrandLoading: (v: boolean) => void;
  // Live: asks the backend for the balance and plan again (after a payment, for example).
  refreshCredits: () => void;
};

// Notification switches (58). Kept here so they stay after leaving the screen. Marketing is off by default.
export type NotifPrefs = { video: boolean; ready: boolean; failed: boolean; low: boolean; billing: boolean; marketing: boolean };

const Ctx = createContext<State | null>(null);

// A product with no real name yet: the photo is analysed once the person is signed in and the name filled in.
const UNNAMED = new Set(['', 'New product', 'Your product']);

const toStored = (p: Product): StoredProduct => ({
  id: p.id, name: p.name, desc: p.desc, price: p.price, uri: p.uri ?? '', uploadId: p.uploadId, photos: p.photos, used: p.used,
});
const fromStored = (p: StoredProduct): Product => ({
  id: p.id, name: p.name, desc: p.desc, price: p.price, photos: p.photos, used: p.used, image: { uri: p.uri }, uri: p.uri, uploadId: p.uploadId,
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const session_ = useSession();
  const [session, setSession] = useState<Session | null>(null);
  const [paysOnWeb, setPaysOnWeb] = useState(false);
  const [planInfo, setPlanInfo] = useState<PlanInfo>(null);
  const liveCredits = startModes.credits === 'live';
  const [plan, setPlan] = useState<Plan>(
    liveCredits ? 'free' : ((['free', 'trial'].includes(query?.get('plan') ?? '') ? query!.get('plan') : 'pro') as Plan), // sample mode: Pro on for testing; Account → Your plan can switch to Free
  );
  const [credits, setCredits] = useState(liveCredits ? 0 : devCreditValue[startCredits]);
  const [devView, setDevView] = useState<DevView>(startView);
  const [devCredits, setDevCreditsState] = useState<DevCredits>(startCredits);
  const [signedIn, setSignedIn] = useState(false);
  const [appearance, setAppearance] = useState<Appearance>((['dark', 'auto'].includes(query?.get('theme') ?? '') ? query!.get('theme') : 'light') as Appearance);
  const [products, setProducts] = useState<Product[]>(startModes.products === 'live' ? [] : seedProducts);
  const [productId, setProductId] = useState<string | null>(null);
  const [library, setLibrary] = useState<LibItem[]>(startModes.jobs === 'live' ? [] : seedLibrary);
  const [brandKit, setBrandKit] = useState(startModes.brand !== 'live');
  const [brandLoading, setBrandLoading] = useState(false);
  const [askedNotifications, setAskedNotifications] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [saves, setSaves] = useState(0);
  const [person, setPerson] = useState<string | null>('ayesha');
  const [apiMode, setApiModes] = useState<Record<Area, Mode>>(startModes);
  const [templates, setTemplates] = useState<Template[]>(seedTemplates);
  const [brands, setBrands] = useState<BrandInfo[]>(startModes.brand === 'live' ? [] : [mockBrand]);
  const [notifPrefs, setNotifPrefs] = useState<NotifPrefs>({ video: true, ready: true, failed: true, low: true, billing: true, marketing: false });

  const isDark = appearance === 'dark' || (appearance === 'auto' && scheme === 'dark');

  // ---- Products kept on this phone (live): load them once, save every change, and let the AI name new photos ----
  const productsLive = apiMode.products === 'live';
  const hydrated = useRef(false);
  const userId = session?.userId ?? null;
  const lastUser = useRef<string | null>(null);
  const tried = useRef(new Set<string>());
  useEffect(() => {
    if (!productsLive) {
      hydrated.current = false;
      return;
    }
    let cancelled = false;
    hydrated.current = false;
    // Someone else signed in (or out): the last account's uploaded products leave the screen.
    if (lastUser.current !== userId) {
      if (lastUser.current) setProducts((now) => now.filter((p) => !p.uploadId));
      lastUser.current = userId;
    }
    live.products
      .list()
      .then((list) => {
        if (cancelled) return;
        // Anything added while this was loading stays.
        // The server's copy wins (fresh picture links); anything added while this was loading stays.
        setProducts((now) => [...now.filter((p) => !list.some((s) => s.id === p.id)), ...list.map(fromStored)]);
        hydrated.current = true;
      })
      .catch(() => {
        hydrated.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, [productsLive, userId]);
  useEffect(() => {
    if (!productsLive || !hydrated.current) return;
    live.products.save(products.filter((p) => p.uri).map(toStored)).catch(() => {});
  }, [products, productsLive]);
  const signedInLive = signedIn && apiMode.auth === 'live';
  useEffect(() => {
    if (!productsLive || !signedInLive) return;
    for (const p of products) {
      if (!p.uri || p.uploadId || tried.current.has(p.id)) continue;
      tried.current.add(p.id);
      live.products
        .guess(p.uri)
        .then((g) =>
          setProducts((now) =>
            now.map((x) => (x.id === p.id ? { ...x, uploadId: g.uploadId, name: UNNAMED.has(x.name.trim()) && g.name ? g.name : x.name, desc: x.desc.trim() ? x.desc : g.desc } : x)),
          ),
        )
        .catch((e) => fail(e));
    }
  }, [products, productsLive, signedInLive]);

  const value = useMemo<State>(
    () => ({
      plan,
      setPlan,
      planInfo,
      setPlanInfo,
      credits,
      addCredits: (n) => setCredits((x) => x + n),
      // Live jobs: the server takes the credits when the job starts and the balance updates by itself.
      // Sample jobs (no generation routes in FastAPI yet) spend on the phone only.
      spend: (n) => {
        if (credits < n) return false;
        if (apiMode.jobs !== 'live') setCredits((x) => x - n);
        return true;
      },
      signedIn,
      setSignedIn: (v) => {
        setSignedIn(v);
        if (!v && apiMode.auth === 'live') void session_.signOut();
      },
      appearance,
      setAppearance,
      c: isDark ? dark : light,
      isDark,
      products,
      addProduct: (p) => setProducts((x) => [p, ...x]),
      removeProduct: (id) => {
        setProducts((x) => x.filter((p) => p.id !== id));
        if (apiMode.products === 'live') live.products.remove(id).catch((e) => fail(e));
      },
      productId,
      setProductId,
      hasProduct: productId !== null && products.some((p) => p.id === productId),
      product: products.find((p) => p.id === productId) ?? products[0] ?? seedProducts[0],
      library,
      addToLibrary: (items) => setLibrary((x) => [...items, ...x]),
      replaceLibrary: setLibrary,
      removeFromLibrary: (ids) => setLibrary((x) => x.filter((i) => !ids.includes(i.id))),
      brandKit,
      setBrandKit,
      brandLoading,
      setBrandLoading,
      refreshCredits: () => void queryClient.invalidateQueries({ queryKey: ['credits'] }),
      askedNotifications,
      setAskedNotifications,
      devView,
      setDevView,
      devCredits,
      setDevCredits: (v) => {
        setDevCreditsState(v);
        setCredits(devCreditValue[v]);
      },
      notifPrefs,
      paysOnWeb,
      setPaysOnWeb,
      setNotifPref: (k, v) => setNotifPrefs((x) => ({ ...x, [k]: v })),
      apiMode,
      setApiMode: (a, m) => {
        setApiModes((x) => ({ ...x, [a]: m }));
        // Back to sample data: put the sample data back.
        if (m === 'mock') {
          if (a === 'credits') {
            setCredits(devCreditValue[devCredits]);
            setPlan('pro');
            setPlanInfo(null);
          }
          if (a === 'products') {
            setProducts(seedProducts);
            setProductId(null);
          }
          if (a === 'templates') setTemplates(seedTemplates);
          if (a === 'jobs') setLibrary(seedLibrary);
          if (a === 'brand') {
            setBrands([mockBrand]);
            setBrandKit(true);
          }
        } else if (a === 'jobs') {
          setLibrary([]);
        } else if (a === 'products') {
          setProducts([]);
          setProductId(null);
        } else if (a === 'brand') {
          setBrands([]);
          setBrandKit(false);
        }
        queryClient.invalidateQueries();
      },
      isLive: (a) => apiMode[a] === 'live',
      session,
      setSession,
      setCredits,
      setProducts,
      templates,
      setTemplates,
      brands,
      setBrands,
      brand: brands.find((b) => b.isDefault) ?? brands[0] ?? null,
      job,
      setJob,
      saves,
      countSave: () => {
        const n = saves + 1;
        setSaves(n);
        return n;
      },
      person,
      setPerson,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [plan, planInfo, paysOnWeb, credits, signedIn, appearance, isDark, products, productId, library, brandKit, brandLoading, askedNotifications, job, saves, person, notifPrefs, devView, devCredits, apiMode, session, templates, brands, session_.signOut],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}
