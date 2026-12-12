import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { useStore } from '@/hooks/useStore';
import { say } from '@/components/ui';

// Stripe sends people back to <scheme>://billing/success or /cancel (STRIPE_SUCCESS_URL / STRIPE_CANCEL_URL
// in the backend .env). The balance and plan are read again, then it's back to Account.
export default function BillingReturn() {
  const { result } = useLocalSearchParams<{ result?: string }>();
  const { refreshCredits } = useStore();

  useEffect(() => {
    refreshCredits();
    if (result === 'success') say('Payment received', 'Your plan and credits update as soon as Stripe confirms it.');
  }, [result, refreshCredits]);

  return <Redirect href="/account" />;
}
