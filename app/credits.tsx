import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { creditPacks, img } from '@/constants/data';
import { useCreditPacks } from '@/hooks/usePlans';
import { buyPack } from '@/lib/purchases';
import { PayFailed, Skeleton } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { Btn, Press, ProBadge, Row, Sheet, T, TextLink, say } from '@/components/ui';

// 56 · Get credits (sheet). Packs are one-time in-app purchases and never expire.
export default function Credits() {
  const { c, credits, addCredits, devView, setDevView, isLive } = useStore();
  const [pick, setPick] = useState(1);
  // Live: the packs and prices come from the backend (GET /plans/credit-packs).
  const lv = isLive('purchases');
  const packsQ = useCreditPacks();
  const packs: { credits: number; price: string; best?: boolean }[] = lv ? (packsQ.data ?? []).map((x, i, all) => ({ credits: x.credits, price: x.price, best: all.length > 2 && i === 1 })) : creditPacks;
  const loading = devView === 'loading' || (lv && packsQ.isLoading);
  const p = packs[Math.min(pick, packs.length - 1)] ?? { credits: 0, price: '' };
  const buy = () => {
    // Live: Stripe Checkout; the backend adds the credits once Stripe confirms the payment.
    if (lv) {
      if (!p.credits) return;
      buyPack(p.credits as 100 | 500 | 1000, ['Thank you', `${p.credits} credits are added to your balance.`], () => router.back());
      return;
    }
    const done = () => {
      addCredits(p.credits);
      router.back();
    };
    if (Platform.OS === 'web') return done();
    say('App Store', `Here the phone shows its purchase sheet: ${p.credits} credits for ${p.price}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm (test)', onPress: done },
    ]);
  };
  return (
    <Sheet
      title="Get credits"
      footer={
        <>
          <Btn label={loading ? 'Loading prices…' : `Buy ${p.credits} credits · ${p.price}`} disabled={loading || !p.credits} onPress={buy} />
          <TextLink
            label="Or upgrade your plan for more each month"
            onPress={() => {
              router.back();
              router.push('/account/plan');
            }}
          />
        </>
      }>
      <Row style={{ justifyContent: 'space-between', backgroundColor: c.card, borderRadius: 14, padding: 14 }}>
        <T soft>Your balance</T>
        <Row gap={6}>
          <Image source={img.coin} style={{ width: 20, height: 20 }} />
          <T v="label">{credits} credits</T>
        </Row>
      </Row>
      {devView === 'error' ? <PayFailed onRetry={() => setDevView('filled')} /> : lv && packsQ.isError ? <PayFailed onRetry={() => packsQ.refetch()} /> : null}
      <Row gap={10}>
        {loading ? [0, 1, 2].map((i) => (
              <View key={i} style={{ flex: 1 }}>
                <Skeleton h={118} r={16} />
              </View>
            )) : packs.map((pk, i) => (
          <Press key={pk.credits} onPress={() => setPick(i)} style={{ flex: 1, backgroundColor: c.card, borderRadius: 16, paddingVertical: 18, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: pick === i ? c.primaryDark : 'transparent' }}>
            {pk.best ? (
              <View style={{ position: 'absolute', top: -11 }}>
                <ProBadge label="Best value" />
              </View>
            ) : null}
            <T v="h1">{pk.credits}</T>
            <T v="small" muted>
              Credits
            </T>
            <T v="label" style={{ marginTop: 6 }}>
              {pk.price}
            </T>
          </Press>
        ))}
      </Row>
      <T v="small" muted center>
        Pack credits never expire.
      </T>
    </Sheet>
  );
}
