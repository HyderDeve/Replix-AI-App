import { request } from "./client";
import { type Infer, array, boolean, literal, nullable, number, object, record, string } from "./decode";

const planDecoder = object({
  id: string,
  slug: string,
  name: string,
  tagline: string,
  price_cents: number,
  credits_per_month: number,
  features: array(string),
  popular: boolean,
  label: nullable(string),
  price: string, // "$29", computed by the backend
  was_price: nullable(string),
});

export type PlanDto = Infer<typeof planDecoder>;

const creditPackDecoder = object({ credits: number, usd: number, price: string });
export type CreditPack = Infer<typeof creditPackDecoder>;

const checkoutDecoder = object({
  status: literal("checkout", "portal"),
  plan: nullable(string),
  checkout_url: nullable(string),
  session_id: nullable(string),
});
export type Checkout = Infer<typeof checkoutDecoder>;

const subscriptionDecoder = object({
  plan_slug: string,
  plan_name: string,
  status: string,
  credits_remaining: number,
  credits_used: number,
  credits_limit: number,
  pack_credits: number,
  current_period_end: nullable(string), // ISO date-time
});
export type Subscription = Infer<typeof subscriptionDecoder>;

const costsDecoder = object({
  photo_per_image: number,
  ad_per_image: number,
  shorts_by_seconds: record(number),
  ugc_by_seconds: record(number),
  concept_by_seconds: record(number),
  max_images_per_job: number,
  video_requires_paid_plan: boolean,
});
export type CreditCosts = Infer<typeof costsDecoder>;

export type PaidPlanSlug = "starter" | "pro" | "scale";
export type CreditPackSize = 100 | 500 | 1000;

/** GET /plans/ (public): free, starter, pro, scale. */
export const listPlans = () => request("/plans/", array(planDecoder), { auth: false });

/** GET /plans/costs (public): the credit price table. */
export const getCreditCosts = () => request("/plans/costs", costsDecoder, { auth: false });

/** GET /plans/credit-packs (public) */
export const listCreditPacks = () => request("/plans/credit-packs", array(creditPackDecoder), { auth: false });

/** GET /plans/current: the active plan and the credits left. */
export const getSubscription = () => request("/plans/current", subscriptionDecoder);

/** POST /plans/select/{slug}: Stripe Checkout url, or the billing portal when already subscribed. */
export const selectPlan = (slug: PaidPlanSlug | (string & {})) =>
  request(`/plans/select/${slug}`, checkoutDecoder, { method: "POST" });

/** POST /plans/credit-packs/{credits}: one-off Stripe Checkout. */
export const buyCreditPack = (credits: CreditPackSize) =>
  request(`/plans/credit-packs/${credits}`, checkoutDecoder, { method: "POST" });

/** POST /plans/portal: update card, change plan or cancel. */
export const openBillingPortal = () => request("/plans/portal", checkoutDecoder, { method: "POST" });

/** The paid tiers the mobile Pricing screen sells ("free" is never selectable). */
export const isPaidPlan = (plan: PlanDto) => plan.slug !== "free";

/** Backend plan -> the app's `Plan` shape (type.d.ts) used by PlanCard and the home screen. */
export const toUiPlan = (plan: PlanDto): Plan => ({
  id: plan.slug,
  name: plan.name,
  tagline: plan.tagline,
  price: plan.price,
  popular: plan.popular,
  features: plan.features,
});
// POST /plans/webhook is called by Stripe, never by the app.
