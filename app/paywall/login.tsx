import { router } from 'expo-router';

import { AuthFootLink, AuthShell } from '@/components/auth';

// 54 · Log in (returning users) — matches Figma.
export default function Login() {
  return (
    <AuthShell
      hero="login"
      title="Welcome back"
      sub="Log in to get your photos, ads and credits back."
      after="/(tabs)"
      foot={<AuthFootLink link="New here? Start free" onPress={() => router.replace('/onboarding/q1')} />}
    />
  );
}
