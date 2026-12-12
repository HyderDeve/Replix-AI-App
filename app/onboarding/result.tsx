import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Download } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BeforeAfter } from '@/components/compare';
import { img } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { Btn, Press, Row, Screen, T, say } from '@/components/ui';

const figma = {
  hero: require('../../assets/figma/first/hero.jpg'),
  original: require('../../assets/figma/first/original.jpg'),
  photo2: require('../../assets/figma/first/photo2.jpg'),
  photo3: require('../../assets/figma/first/photo3.jpg'),
};

// 9 · First result (Figma 906:2063). Big result with a before / after slider, then the other photos
// (Original, Photo 2, Photo 3) as cards. Tap a card to show it big.
export default function FirstResult() {
  const { c, product } = useStore();
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const isAd = kind === 'ad';
  const before = product.uri ? { uri: product.uri } : figma.original;
  const results = isAd ? [img.adResult] : [figma.hero, figma.photo2, figma.photo3];
  const [shown, setShown] = useState(0);
  const thumbs = [
    { label: 'Original', image: before, i: -1 },
    { label: 'Photo 2', image: figma.photo2, i: 1 },
    { label: 'Photo 3', image: figma.photo3, i: 2 },
  ];
  return (
    <Screen
      footer={
        <View style={{ gap: space.md }}>
          <Btn
            label="Download"
            variant="secondary"
            icon={<Download size={18} color={c.text} />}
            onPress={() => say('Saved to Photos', 'In the real app this saves to your camera roll.')}
          />
          <Btn label="Start creating" onPress={() => router.replace('/paywall/try')} />
        </View>
      }>
      <T v="h1" style={{ marginTop: space.md }}>
        {isAd ? "Here's your first ad" : "Here's what Replix made from one photo"}
      </T>
      <BeforeAfter before={before} after={results[shown] ?? results[0]} height={297} />
      {isAd ? null : (
        <View style={{ gap: space.lg }}>
          <Row gap={space.sm}>
            {thumbs.map((t) => {
              const on = t.i === shown;
              return (
                <Press
                  key={t.label}
                  accessibilityLabel={t.label}
                  accessibilityState={{ selected: on }}
                  onPress={() => (t.i >= 0 ? setShown(t.i) : setShown(0))}
                  style={{ flex: 1, height: 168, borderRadius: 10, backgroundColor: c.card, overflow: 'hidden', borderWidth: 2, borderColor: on ? c.primaryDark : 'transparent' }}>
                  <Image source={t.image} style={{ height: 128 }} contentFit="cover" />
                  <Text style={{ fontFamily: font.headBold, fontSize: 14, color: c.text, marginTop: 10, marginLeft: 8 }}>{t.label}</Text>
                </Press>
              );
            })}
          </Row>
          <T soft center>
            4 studio photos from one photo. Save them or make more.
          </T>
        </View>
      )}
    </Screen>
  );
}
