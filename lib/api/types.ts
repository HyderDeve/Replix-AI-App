// Types the screens use to talk to "the backend". The screens never import the FastAPI endpoint
// modules directly (lib/api/auth.ts, plans.ts, ...): they go through the `Api` shape below, which
// lib/api/live.ts implements on top of them. Parts of the app that FastAPI doesn't cover yet
// (generation jobs, library, templates) run on sample data, see lib/api/config.ts.

// Each part of the app can run on sample data ("mock") or on the live FastAPI backend, one at a time.
export type Area = 'auth' | 'credits' | 'templates' | 'products' | 'brand' | 'jobs' | 'notifications' | 'purchases';
export const areas: Area[] = ['auth', 'credits', 'templates', 'products', 'brand', 'jobs', 'notifications', 'purchases'];
export type Mode = 'mock' | 'live';

export type Studio = 'photo' | 'ad' | 'ugc' | 'shorts' | 'concept' | 'cutout' | 'batch';
export type Aspect = '1:1' | '4:5' | '9:16' | '16:9';

// ---------- what screens get ----------
export type Session = { userId: string; email: string | null };
export type PlanSlug = 'free' | 'starter' | 'pro' | 'scale';
export type LibraryEntry = {
  id: string; jobId: string; kind: 'photo' | 'ad' | 'video'; studio: string; title: string;
  image: string | null; video: string | null; aspect: string; createdAt: string;
};
export type CreditsInfo = {
  credits: number;
  plan: 'free' | 'pro' | 'trial';
  // The backend's own plan (GET /plans/current).
  planSlug?: PlanSlug | string;
  planName?: string;
  periodEnd?: string | null;
  creditsLimit?: number;
  paysOnWeb?: boolean;
};
// The six colour slots of a brand kit (GET /brand-kit), plus up to 8 extras.
export type Palette = {
  primary: string | null; secondary: string | null; accent: string | null; background: string | null; text: string | null;
  extras: string[];
};
export type BrandInfo = {
  id: string; name: string; website: string | null; colors: string[]; palette: Palette; fonts: { heading: string; body: string } | null;
  toneTags: string[]; about: string | null; logo: string | null; isDefault: boolean;
};
export type BrandPatch = {
  name?: string;
  website?: string;
  palette?: Palette;
  fonts?: { heading: string; body: string };
  toneTags?: string[];
  about?: string;
};
export type NewProduct = { name: string; desc?: string; price?: string; photoUri: string };
/** What the AI saw in a product photo, turned into what the product form needs. */
export type ProductGuess = { uploadId: string; name: string; desc: string };
export type WriteField = 'script' | 'motion' | 'idea' | 'ending' | 'story';

// The generation request the Studio screens build (see lib/jobreq.ts). FastAPI has no generation
// routes yet, so it only feeds the on-device sample maker; when the routes exist, lib/api/live.ts
// `jobs.*` is the one place to connect them.
export type JobRequest = {
  studio: 'photo' | 'ad' | 'shorts' | 'ugc' | 'concept';
  kind: 'photo' | 'ad' | 'video';
  inputs: { studio: JobRequest['studio'] } & Record<string, unknown>;
  product: { id: string; name: string; imageUrl: string };
  aspect: '1:1' | '4:5' | '9:16' | '16:9';
  count: number;
  seconds?: number;
  note?: string;
  cost: number;
  brandKitId?: string;
  showLogo?: boolean;
};
export type JobStatus = {
  id: string; status: 'queued' | 'running' | 'done' | 'failed'; progress: number; refunded: boolean; error: string | null;
  outputs: { id: string; image?: string; video?: string }[];
  // Concept ads wait here ("Check your scenes") until approved.
  review?: {
    frames: string[]; shots: { beat: string; frame: string; motion: string }[]; redosLeft: number; issues: string[][];
    sound?: { voiceover: string; music: string; tagline: string };
  };
};
export type ConceptAction =
  | { action: 'redo'; index: number; note?: string }
  | { action: 'move'; index: number; dir: -1 | 1 }
  | { action: 'accept'; index: number }
  | { action: 'sound'; voiceover: string; music: string; tagline?: string }
  | { action: 'plan' }
  | { action: 'approve' };
export type NotificationPrefs = { video: boolean; ready: boolean; failed: boolean; low: boolean; billing: boolean; marketing: boolean };

// The whole backend, as the screens see it.
export interface Api {
  profile: {
    // Name comes from /auth/me (first + last name); renaming is PATCH /auth/me.
    get(): Promise<{ name: string | null; avatarUrl: string | null }>;
    setName(name: string): Promise<void>;
  };
  account: {
    // DELETE /preferences/account: removes the login and everything stored for it.
    remove(): Promise<void>;
  };
  reports: {
    // "Report this result": POST /reports
    create(r: { outputId: string | null; kind: 'photo' | 'ad' | 'video'; reason: string }): Promise<void>;
  };
  credits: {
    // GET /plans/current
    get(): Promise<CreditsInfo>;
    // Calls back whenever the balance may have changed (app comes back to the front).
    watch(cb: () => void): () => void;
  };
  templates: { list(): Promise<{ slug: string; studio: 'photo' | 'ad'; name: string; pro: boolean }[]> };
  products: {
    // Products are saved on the server (/products) and cached on the phone. A new photo is uploaded and
    // analyzed first (/upload), so the form can be filled in for the person.
    list(): Promise<StoredProduct[]>;
    save(list: StoredProduct[]): Promise<void>;
    remove(id: string): Promise<void>;
    guess(photoUri: string): Promise<ProductGuess>;
  };
  brand: {
    // /brand-kit/*
    list(): Promise<BrandInfo[]>;
    create(input: { name: string; website?: string }): Promise<BrandInfo>;
    update(id: string, patch: BrandPatch): Promise<BrandInfo>;
    setDefault(id: string): Promise<BrandInfo>;
    scan(url: string): Promise<BrandInfo>;
    remove(): Promise<void>;
  };
  library: {
    list(): Promise<LibraryEntry[]>;
    remove(ids: string[]): Promise<void>;
  };
  jobs: {
    start(req: JobRequest): Promise<{ jobId: string; cost: number }>;
    run(id: string): Promise<{ started: boolean }>;
    get(id: string): Promise<JobStatus>;
    cancel(id: string): Promise<{ refunded: number }>;
    concept(id: string, a: ConceptAction): Promise<void>;
    watch(id: string, cb: () => void): () => void;
    cutout(productId: string): Promise<{ imageUrl: string; path: string; cost: number }>;
    // "Write with AI": POST /write
    write(field: WriteField, product: { name: string; desc: string }): Promise<string>;
  };
  notifications: {
    // The switches are PATCH /preferences/notifications; the phone's push token is /notifications/token.
    prefs(): Promise<NotificationPrefs>;
    setPrefs(p: Partial<NotificationPrefs>): Promise<NotificationPrefs>;
    register(): Promise<void>;
    unregister(): Promise<void>;
  };
  purchases: {
    // Stripe Checkout (POST /plans/select/{slug}, POST /plans/credit-packs/{credits}) in the in-app browser.
    // false = they closed it without paying.
    subscribe(slug: 'starter' | 'pro' | 'scale'): Promise<boolean>;
    buyCredits(credits: 100 | 500 | 1000): Promise<boolean>;
    // Update card, change plan or cancel (POST /plans/portal).
    manage(): Promise<void>;
  };
}

/** A product as kept on the phone. `uri` is the picked photo, `uploadId` the FastAPI upload it became. */
export type StoredProduct = {
  id: string;
  name: string;
  desc: string;
  price?: string;
  uri: string;
  uploadId?: string;
  serverId?: string; // id of the product on the server, once saved there
  photos: number;
  used: number;
};

// An error with a code the screens can react to: 'no_credits' -> credits sheet, 'plan_required' -> paywall.
export class ServerError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
  ) {
    super(message);
  }
}

// The part of the server isn't there (yet).
export class NotReadyError extends Error {
  constructor(what: string) {
    super(`${what} isn't connected to the server yet. It runs on sample data for now.`);
  }
}
