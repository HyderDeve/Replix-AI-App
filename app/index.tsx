import { Redirect } from 'expo-router';

import { useSession } from '@/hooks/useSession';
import { useStore } from '@/hooks/useStore';

// Where the app opens: a saved login goes straight to the app, everyone else starts with onboarding.
// With the sign-in area on sample data (review mode) it always starts with onboarding.
export default function Index() {
  const { status } = useSession();
  const { isLive } = useStore();

  if (isLive('auth')) {
    if (status === 'loading') return null;
    return <Redirect href={status === 'signedIn' ? '/(tabs)' : '/onboarding/welcome'} />;
  }
  return <Redirect href="/onboarding/welcome" />;
}
