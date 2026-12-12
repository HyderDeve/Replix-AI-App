import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { adStyles, onboardingBackgrounds } from '@/constants/data';
import { OnbHeader } from '@/components/onb';
import { Btn, Grid, Screen, T, Tile } from '@/components/ui';

// 7a · Pick a background (Photoshoot) / 7b · Pick an ad style (Ad)
export default function Style() {
  const { kind } = useLocalSearchParams<{ kind: 'photo' | 'ad' }>();
  const isAd = kind === 'ad';
  // 7b uses the four ad examples from Figma 922:1024. The pictures say what each style is, so no labels (names stay for screen readers).
  const figmaAds = [1, 2, 3, 4].map((n) => [require('../../assets/figma/adstyle/1.jpg'), require('../../assets/figma/adstyle/2.jpg'), require('../../assets/figma/adstyle/3.jpg'), require('../../assets/figma/adstyle/4.jpg')][n - 1]);
  const list = isAd ? adStyles.slice(0, 4).map((s, i) => ({ ...s, image: figmaAds[i] })) : onboardingBackgrounds;
  const [pick, setPick] = useState<string | null>(null);
  return (
    <Screen
      header={<OnbHeader step={5} />}
      footer={<Btn label={isAd ? "Make my ad" : "Make my photoshoot"} disabled={!pick} onPress={() => router.push(`/onboarding/making?kind=${kind}`)} />}>
      <View style={{ gap: 8, marginTop: 12 }}>
        <T v="h1">{isAd ? 'Pick an ad style' : 'Pick a background'}</T>
        <T soft>
          {isAd ? 'We write the headline and lay it out for you. You can change the words later, free.' : "We'll place your product in this scene and light it to match."}
        </T>
      </View>
      <Grid cols={2} gap={12}>
        {list.map((s) => (
          <Tile key={s.id} image={s.image} a11y={s.name} h={isAd ? 165 : 180} selected={pick === s.id} onPress={() => setPick(s.id)} />
        ))}
      </Grid>
    </Screen>
  );
}
