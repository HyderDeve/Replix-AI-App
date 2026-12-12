import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { OnbHeader } from '@/components/onb';
import { useStore } from '@/hooks/useStore';
import { Btn, Card, Screen, T } from '@/components/ui';

const options = [
  ['Yes, I run an online store', 'Shopify, Amazon, Etsy, TikTok Shop…'],
  ["I'm just getting started", 'Launching my first product soon'],
  ["I'm an agency or designer", 'Creating product ads for clients'],
  ["I don't sell products", 'Exploring photos & ad tools'],
];

// 2 · Question 1 of 2
export default function Q1() {
  const { c } = useStore();
  const [pick, setPick] = useState(-1);
  return (
    <Screen header={<OnbHeader step={1} skipTo="/onboarding/photo" />} footer={<Btn label="Continue" disabled={pick < 0} onPress={() => router.push('/onboarding/q2')} />}>
      <View style={{ gap: 8, marginTop: 12 }}>
        <T v="h1">Do you sell physical products online?</T>
        <T soft>We'll set Replix up for you. Takes 20 seconds.</T>
      </View>
      {options.map(([title, sub], i) => (
        <Card key={title} onPress={() => setPick(i)} style={{ borderWidth: 1.5, borderColor: pick === i ? c.primaryDark : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: pick === i ? c.primary : c.line, alignItems: 'center', justifyContent: 'center' }}>
            {pick === i ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.primary }} /> : null}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="label">{title}</T>
            <T v="small" muted>
              {sub}
            </T>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
