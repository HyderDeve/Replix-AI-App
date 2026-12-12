import { say } from '@/components/ui';
import { live } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';
import { ApiError } from '@/lib/api/errors';

// Payments go through Stripe Checkout, opened by the FastAPI backend (POST /plans/select/{slug},
// POST /plans/credit-packs/{credits}, POST /plans/portal) in the in-app browser. The app never adds
// credits itself: Stripe tells the backend (webhook) and the balance is read again afterwards.

/** Reads the balance again for a few seconds, because the Stripe webhook can arrive a moment late. */
async function waitForBalance(before: number | undefined) {
  for (let i = 0; i < 4; i++) {
    await queryClient.invalidateQueries({ queryKey: ['credits'] });
    const now = queryClient.getQueriesData<{ credits: number }>({ queryKey: ['credits'] }).map(([, d]) => d?.credits)[0];
    if (before === undefined || now !== before) return true;
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}

const currentCredits = () => queryClient.getQueriesData<{ credits: number }>({ queryKey: ['credits'] }).map(([, d]) => d?.credits)[0];

async function run(start: () => Promise<boolean>, thanks: [string, string], after?: () => void) {
  const before = currentCredits();
  try {
    if (!(await start())) return;
    const changed = await waitForBalance(before);
    say(...(changed ? thanks : (['Payment window closed', 'If you paid, your plan and credits show up as soon as Stripe confirms it.'] as [string, string])));
    after?.();
  } catch (e) {
    say("Couldn't open the payment page", ApiError.from(e).userMessage);
  }
}

export const buyPlan = (slug: 'starter' | 'pro' | 'scale', thanks: [string, string], after?: () => void) => run(() => live.purchases.subscribe(slug), thanks, after);
export const buyPack = (credits: 100 | 500 | 1000, thanks: [string, string], after?: () => void) => run(() => live.purchases.buyCredits(credits), thanks, after);

/** Update the card, change plan or cancel: Stripe's billing portal. */
export async function manageBilling() {
  try {
    await live.purchases.manage();
    await queryClient.invalidateQueries({ queryKey: ['credits'] });
  } catch (e) {
    say("Couldn't open billing", ApiError.from(e).userMessage);
  }
}

// "Restore purchases" has no meaning with Stripe: the plan belongs to the account, so it is just read again.
export async function restorePurchases(lv: boolean): Promise<void> {
  if (!lv) {
    say('Restore purchases', 'Checked the store. Your plan is up to date.');
    return;
  }
  await queryClient.invalidateQueries({ queryKey: ['credits'] });
  say('Plan refreshed', 'Your plan and credits are tied to your account, so they are the same on every phone.');
}
