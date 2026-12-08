import { Redirect } from "expo-router";

/** Stripe sends people back to <scheme>://billing/success or /cancel. Both land on Pricing, which reloads on focus. */
export default function BillingReturn() {
  return <Redirect href="/pricing" />;
}
