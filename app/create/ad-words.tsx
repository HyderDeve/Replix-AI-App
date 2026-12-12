import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { cost } from '@/constants/data';
import { useGenerate } from '@/hooks/useGenerate';
import { aspectOf } from '@/lib/jobreq';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Chip, Label, NumberPick, Press, Row, Screen, Segmented, StepLabel, T, Toggle } from '@/components/ui';

const headlines = {
  shoppers: ['Glow that lasts all day', 'Your skin, but better', 'The serum everyone asks about'],
  business: ['Stock the serum clients reorder', 'Vitamin C that sells itself', 'Wholesale glow, retail margins'],
};
// Each extra size is a separate render, so it costs 1 credit. The first size is included.
const sizeList = ['Feed 4:5', 'Story 9:16', 'Square 1:1', 'Wide 16:9'];
const EXTRA_SIZE = 1;

// 25b · Ad step 2 of 2: your words. AI writes 3 headlines; offer and rating are optional.
export default function AdWords() {
  const { c, isLive } = useStore();
  // Live: the server's price (2 credits per version, one size per ad). No background-removal add-on there.
  const lv = isLive('jobs');
  const generate = useGenerate();
  const { style } = useLocalSearchParams<{ style?: string }>();
  const [who, setWho] = useState<'shoppers' | 'business'>('shoppers');
  const [h, setH] = useState(0);
  const [sizes, setSizes] = useState<string[]>(['Feed 4:5']);
  const [custom, setCustom] = useState('');
  const [offer, setOffer] = useState('20% off this week');
  const [rating, setRating] = useState('4.9★ from 2,000 reviews');
  const [brand, setBrand] = useState(true);
  const [count, setCount] = useState(1);
  const [removeBg, setRemoveBg] = useState(false);
  const total = lv ? cost.ad * count : (cost.ad + (removeBg ? cost.removeBg : 0) + (sizes.length - 1) * EXTRA_SIZE) * count;
  const input = { fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 52 };

  return (
    <Screen
      header={<AppBar title="Ad" />}
      footer={<Btn label={`Make ${count} ad${count === 1 ? '' : 's'} · ${total} credits`} onPress={() =>
            generate({
              tool: 'ad',
              label: 'Ad',
              credits: total,
              count,
              prompt: [custom, offer, rating].join('\n'),
              request: {
                studio: 'ad',
                kind: 'ad',
                aspect: aspectOf(sizes[0]),
                count,
                // The headline you picked or wrote; the server's writer uses it as given.
                note: `Headline: ${h === -1 ? custom : headlines[who][h]}`,
                showLogo: brand,
                inputs: {
                  studio: 'ad',
                  themeId: style ?? null,
                  audience: who === 'business' ? 'b2b' : 'b2c',
                  ...(offer.trim() ? { offer: offer.trim().slice(0, 120) } : {}),
                  ...(rating.trim() ? { proof: rating.trim().slice(0, 200) } : {}),
                },
              },
            })
          }
        />
      }>
      <StepLabel step={2} of={2} text="Your words" />
      <Label>Who is it for?</Label>
      <Segmented
        options={[
          { key: 'shoppers', label: 'Shoppers' },
          { key: 'business', label: 'Businesses' },
        ]}
        value={who}
        onChange={(v) => {
          setWho(v);
          setH(0);
        }}
      />
      <Label>Headline (we wrote 3 for you)</Label>
      {headlines[who].map((x, i) => (
        <Press key={x} onPress={() => setH(i)} style={{ backgroundColor: c.card, borderRadius: 14, padding: 16, borderWidth: 1.5, borderColor: h === i ? c.primaryDark : 'transparent' }}>
          <T v="bodyMed">{x}</T>
        </Press>
      ))}
      <TextInput value={custom} onChangeText={(t) => { setCustom(t); setH(-1); }} placeholder="Or write your own" placeholderTextColor={c.textMuted} style={[input, h === -1 && { borderWidth: 1.5, borderColor: c.primaryDark }]} />
      <Label>Offer (optional)</Label>
      <TextInput value={offer} onChangeText={setOffer} placeholder="e.g. 20% off this week" placeholderTextColor={c.textMuted} style={input} />
      <Label>Rating or review (optional)</Label>
      <TextInput value={rating} onChangeText={setRating} placeholder="e.g. 4.9★ from 2,000 reviews" placeholderTextColor={c.textMuted} style={input} />
      <Label>{lv ? 'Size' : `Sizes · first one included, +${EXTRA_SIZE} credit each extra`}</Label>
      <Row wrap gap={8}>
        {sizeList.map((s) => {
          const on = sizes.includes(s);
          return <Chip key={s} label={s} selected={on} onPress={() => setSizes(lv ? [s] : on ? (sizes.length > 1 ? sizes.filter((x) => x !== s) : sizes) : [...sizes, s])} />;
        })}
      </Row>
      <View style={{ gap: 18, backgroundColor: c.card, borderRadius: 16, padding: 16 }}>
        <Toggle label="Use brand kit: Glow Co." sub="Your logo, colours and fonts" value={brand} onChange={setBrand} />
        {lv ? null : <Toggle label="Remove background first" sub="Cleaner results · +1 credit" value={removeBg} onChange={setRemoveBg} />}
      </View>
      <Label>How many versions · 2 credits each</Label>
      <NumberPick value={count} onChange={setCount} />
    </Screen>
  );
}
