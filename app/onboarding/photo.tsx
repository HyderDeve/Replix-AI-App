import { router } from 'expo-router';
import { Lightbulb } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { img } from '@/constants/data';
import { OnbHeader } from '@/components/onb';
import { pickPhoto } from '@/lib/pick';
import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { Btn, Grid, PhotoSourceCards, Row, Screen, T, Tile } from '@/components/ui';

// Figma 4 samples: perfume, running shoes, headphones (the same products as in the sample library).
const samples = [
  { id: 'gift', image: require('../../assets/figma/photo/sample1.jpg') },
  { id: 'cream', image: require('../../assets/figma/photo/sample2.jpg') },
  { id: 'lipoil', image: require('../../assets/figma/photo/sample3.jpg') },
];

// 4 · Add your product photo
export default function Photo() {
  const { c, setProductId, addProduct } = useStore();
  const [sample, setSample] = useState<string | null>(null);

  const useUpload = async () => {
    const uri = await pickPhoto('library');
    if (!uri) return;
    addProduct({ id: 'mine', name: 'Your product', desc: '', photos: 1, used: 0, image: img.serum, uri });
    setProductId('mine');
    router.push('/onboarding/what');
  };

  return (
    <Screen
      header={<OnbHeader step={3} skipTo="/paywall/try" />}
      footer={
        <Btn
          label={sample ? 'Continue with this sample' : 'Pick a sample'}
          disabled={!sample}
          onPress={() => {
            if (!sample) return;
            setProductId(sample);
            router.push('/onboarding/what');
          }}
        />
      }>
      <View style={{ gap: 8, marginTop: 12 }}>
        <T v="h1">Add your product photo</T>
        <T soft>One photo is all we need. Next you pick what to make from it.</T>
      </View>
      <PhotoSourceCards onCamera={() => router.push('/onboarding/camera')} onLibrary={useUpload} />
      <Row gap={space.md}>
        <View style={{ flex: 1, height: 1, backgroundColor: c.line }} />
        <T v="small" color={c.text} style={{ fontFamily: font.headReg }}>
          or try a sample
        </T>
        <View style={{ flex: 1, height: 1, backgroundColor: c.line }} />
      </Row>
      <Grid cols={3}>
        {samples.map((s) => (
          <Tile key={s.id} image={s.image} h={150} selected={sample === s.id} onPress={() => setSample(s.id)} />
        ))}
      </Grid>
      <Row gap={10} style={{ backgroundColor: c.card, borderRadius: 14, padding: 14 }}>
        <Lightbulb size={20} color={c.warn} />
        <T v="small" soft style={{ flex: 1 }}>
          Tip: plain background, good light, product in frame.
        </T>
      </Row>
    </Screen>
  );
}
