import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { OnbHeader } from '@/components/onb';
import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { Btn, Press, Row, Screen, T } from '@/components/ui';

// 6 · What to make (Figma 906:1474). Two cards, each with two overlapping example photos fading into the card.
// Figma shows Photoshoot pre-selected; here nothing is picked until the user taps (no defaults).
export default function What() {
  const { c } = useStore();
  const [pick, setPick] = useState<'photo' | 'ad' | null>(null);
  const opts = [
    { key: 'photo' as const, title: 'Photoshoot', sub: 'Studio photos of your product', a: require('../../assets/figma/what/photo1.jpg'), b: require('../../assets/figma/what/photo2.jpg') },
    { key: 'ad' as const, title: 'Ad', sub: 'Ready to post, with your words', a: require('../../assets/figma/what/ad1.jpg'), b: require('../../assets/figma/what/ad2.jpg') },
  ];
  const fade = [c.card + '00', c.card] as const;
  return (
    <Screen header={<OnbHeader step={4} />} footer={<Btn label="Continue" disabled={!pick} onPress={() => router.push(`/onboarding/style?kind=${pick}`)} />}>
      <View style={{ gap: space.sm, marginTop: space.md }}>
        <T v="h1">What should we make?</T>
        <T soft>Both are free to try and take about 15 seconds.</T>
      </View>
      <Row gap={space.sm}>
        {opts.map((o) => {
          const on = pick === o.key;
          return (
            <Press
              key={o.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={o.title}
              onPress={() => setPick(o.key)}
              style={{ flex: 1, height: 258, borderRadius: 15, backgroundColor: c.card, borderWidth: 2, borderColor: on ? c.primaryDark : 'transparent', overflow: 'hidden' }}>
              <View style={{ height: 150 }}>
                <Image source={o.a} style={{ position: 'absolute', left: 20, top: 22, width: 70, height: 94, borderRadius: 7 }} contentFit="cover" />
                <LinearGradient pointerEvents="none" colors={fade} style={{ position: 'absolute', left: 20, top: 72, width: 64, height: 66 }} />
                <Image source={o.b} style={{ position: 'absolute', left: 84, top: 59, width: 70, height: 94, borderRadius: 7 }} contentFit="cover" />
                <LinearGradient pointerEvents="none" colors={fade} style={{ position: 'absolute', left: 52, top: 112, width: 104, height: 52 }} />
              </View>
              <View style={{ position: 'absolute', left: 14, right: 12, top: 179, gap: 3 }}>
                <Text style={{ fontFamily: font.head, fontSize: 18, lineHeight: 25, letterSpacing: -0.36, color: c.text }}>{o.title}</Text>
                <Text style={{ fontFamily: font.tight, fontSize: 15, lineHeight: 18, letterSpacing: -0.3, color: c.textMuted }}>{o.sub}</Text>
              </View>
            </Press>
          );
        })}
      </Row>
    </Screen>
  );
}
