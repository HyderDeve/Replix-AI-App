import { router } from 'expo-router';
import { View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { BackButton, Press, Row, T } from '@/components/ui';

// Header for onboarding steps: back, one 5-step progress bar, Skip.
export function OnbHeader({ step, skipTo }: { step: number; skipTo?: string }) {
  const { c } = useStore();
  return (
    <Row style={{ paddingHorizontal: 20, height: 52 }} gap={14}>
      <BackButton />
      <Row gap={5} style={{ flex: 1 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? c.primary : c.line }} />
        ))}
      </Row>
      {skipTo ? (
        <Press hitSlop={10} onPress={() => router.push(skipTo as never)}>
          <T v="bodyMed" soft>
            Skip
          </T>
        </Press>
      ) : (
        <View style={{ width: 30 }} />
      )}
    </Row>
  );
}
