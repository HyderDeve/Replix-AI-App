import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { AuthFootLink, AuthShell } from '@/components/auth';
import { useStore } from '@/hooks/useStore';
import { BackButton, TextLink } from '@/components/ui';

// 14 · Create account (iPhone) / 15 · Android (no Apple button) — matches Figma.
// Free plan: an account is required (free credits are tied to it, so reinstalling can't farm credits).
// After paying: it can be skipped ("Not now"). Apple doesn't allow forcing an account after an in-app purchase.
export default function Signup() {
  const { c } = useStore();
  const { free } = useLocalSearchParams<{ free?: string }>();
  return (
    <AuthShell
      hero="signup"
      title={free ? 'Create your free account' : 'Save your work and your trial'}
      sub={free ? 'Your free credits and everything you make stay safe in your account.' : 'One tap. Your photos, ads and credits stay safe on every device.'}
      after="/(tabs)"
      top={free ? <BackButton /> : undefined}
      foot={
        <View style={{ gap: 6, alignItems: 'center' }}>
          <AuthFootLink lead="Already have an account?" link="Log in" onPress={() => router.push('/paywall/login')} />
          {free ? null : <TextLink label="Not now" color={c.textMuted} onPress={() => router.replace('/(tabs)')} />}
        </View>
      }
    />
  );
}
