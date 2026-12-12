import { router } from 'expo-router';
import { AlertTriangle, X } from 'lucide-react-native';
import { View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { space } from '@/constants/theme';
import { Btn, Row, Sheet, T } from '@/components/ui';

// 13 · Closing the paywall (Figma 906:4820). Left-aligned: what they lose, what the free plan is, then two choices.
export default function Leave() {
  const { c, setPlan, signedIn } = useStore();
  return (
    <Sheet
      footer={
        <View style={{ gap: space.md }}>
          <Btn label="Keep my free trial" onPress={() => router.back()} />
          <Btn
            label="Continue with free plan"
            variant="secondary"
            onPress={() => {
              setPlan('free');
              router.dismissAll();
              router.replace(signedIn ? '/(tabs)' : '/paywall/signup?free=1');
            }}
          />
        </View>
      }>
      <T v="h2">Leave without your free week?</T>
      <View style={{ gap: space.sm }}>
        {['7 days of full Pro access', 'Credits for photos, ads and videos', 'Exports without the Replix logo'].map((s) => (
          <Row key={s} gap={space.sm}>
            <X size={16} color={c.danger} strokeWidth={2.5} />
            <T v="small" soft>
              {s}
            </T>
          </Row>
        ))}
      </View>
      <Row gap={space.sm} style={{ backgroundColor: c.dangerSoft, borderRadius: 10, paddingHorizontal: space.md, paddingVertical: space.sm }}>
        <AlertTriangle size={16} color={c.danger} />
        <T v="small" color={c.danger} style={{ flex: 1 }}>
          Free plan: 10 credits to start, with the Replix logo.
        </T>
      </Row>
    </Sheet>
  );
}
