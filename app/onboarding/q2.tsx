import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { OnbHeader } from '@/components/onb';
import { Btn, Chip, Row, Screen, T } from '@/components/ui';

const what = ['Fashion', 'Beauty & skincare', 'Jewelry', 'Shoes', 'Home & decor', 'Health', 'Food & drinks', 'Pets', 'Electronics', 'Other'];
const where = ['Shopify', 'Amazon', 'Etsy', 'TikTok Shop', 'Instagram', 'My own website', 'Not yet'];

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

// 3 · Question 2 of 2
export default function Q2() {
  const [a, setA] = useState<string[]>([]);
  const [b, setB] = useState<string[]>([]);
  return (
    <Screen header={<OnbHeader step={2} skipTo="/onboarding/photo" />} footer={<Btn label="Continue" disabled={!a.length && !b.length} onPress={() => router.push('/onboarding/photo')} />}>
      <View style={{ gap: 8, marginTop: 12 }}>
        <T v="h1">What do you sell?</T>
        <T soft>Pick all that apply.</T>
      </View>
      <Row wrap gap={8}>
        {what.map((w) => (
          <Chip key={w} label={w} selected={a.includes(w)} onPress={() => setA(toggle(a, w))} />
        ))}
      </Row>
      <T v="h3" style={{ marginTop: 8 }}>
        Where do you sell?
      </T>
      <Row wrap gap={8}>
        {where.map((w) => (
          <Chip key={w} label={w} selected={b.includes(w)} onPress={() => setB(toggle(b, w))} />
        ))}
      </Row>
    </Screen>
  );
}
