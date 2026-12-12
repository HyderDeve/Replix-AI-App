import { router, useLocalSearchParams } from 'expo-router';
import { Coins, Crown } from 'lucide-react-native';
import { View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { Btn, Card, ProBadge, Row, Sheet, T } from '@/components/ui';

// 57 · Not enough credits (sheet)
export default function NoCredits() {
  const { c, credits, plan } = useStore();
  const { need } = useLocalSearchParams<{ need: string }>();
  return (
    <Sheet title="Not enough credits" footer={<Btn label="Cancel" variant="secondary" onPress={() => router.back()} />}>
      <T soft>
        This needs {need} credits. You have {credits}.
      </T>
      <Card
        onPress={() => {
          router.back();
          router.push('/credits');
        }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Coins size={24} color={c.text} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="label">Get a credit pack</T>
          <T v="small" muted>
            From 20 credits · they never expire
          </T>
        </View>
      </Card>
      {plan !== 'pro' ? (
        <Card
          onPress={() => {
            router.back();
            router.push('/paywall');
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
            <Crown size={24} color={c.text} />
          </View>
          <View style={{ flex: 1 }}>
            <Row gap={8}>
              <T v="label">Go Pro</T>
              <ProBadge small />
            </Row>
            <T v="small" muted>
              100 credits every month
            </T>
          </View>
        </Card>
      ) : null}
    </Sheet>
  );
}
