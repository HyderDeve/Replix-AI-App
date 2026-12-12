import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { cost, img } from '@/constants/data';
import { mockBrand, useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Label, Screen, T, TextLink } from '@/components/ui';

// 48 · Edit ad. Changing words is free and updates as you type; a new style costs credits.
export default function EditAd() {
  const { c, brand } = useStore();
  const [head, setHead] = useState('Glow that lasts all day');
  const [offer, setOffer] = useState('20% off this week');
  const [rating, setRating] = useState('4.9★ from 2,000 reviews');
  const input = { fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 52 };
  return (
    <Screen header={<AppBar title="Edit ad" />} footer={<Btn label="Save changes" onPress={() => router.back()} />}>
      <View style={{ height: 300, borderRadius: 16, overflow: 'hidden', alignSelf: 'center', aspectRatio: 4 / 5 }}>
        <Image source={img.adResult} style={{ flex: 1 }} contentFit="cover" />
        <View style={{ position: 'absolute', left: 14, right: 14, top: 14, gap: 6 }}>
          <Text style={{ fontFamily: font.headBold, fontSize: 22, color: c.onMedia, textShadowColor: c.scrim, textShadowRadius: 6 }}>{head}</Text>
          {offer ? (
            <View style={{ alignSelf: 'flex-start', backgroundColor: brand?.colors[0] ?? mockBrand.colors[0], borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontFamily: font.bodySemi, fontSize: 13, color: brand?.colors[2] ?? mockBrand.colors[2] }}>{offer}</Text>
            </View>
          ) : null}
        </View>
        {rating ? <Text style={{ position: 'absolute', left: 14, bottom: 14, fontFamily: font.bodySemi, fontSize: 13, color: c.onMedia, textShadowColor: c.scrim, textShadowRadius: 6 }}>{rating}</Text> : null}
      </View>
      <T v="small" muted center>
        Changing words is free and updates as you type. All sizes update too.
      </T>
      <Label>Headline</Label>
      <TextInput value={head} onChangeText={setHead} style={input} />
      <Label>Offer (optional)</Label>
      <TextInput value={offer} onChangeText={setOffer} style={input} />
      <Label>Rating or review (optional)</Label>
      <TextInput value={rating} onChangeText={setRating} style={input} />
      <TextLink label={`Try another style · ${cost.ad} credits`} color={c.link} onPress={() => router.push('/create/ad')} />
    </Screen>
  );
}
