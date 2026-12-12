import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { img } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Chip, Label, Press, Row, Screen, Segmented, T } from '@/components/ui';

const colours = ['#FFFFFF', '#FFAA01', '#0A0B00', '#2F4E90'];
const crops: Record<string, number> = { Square: 1, Portrait: 4 / 5, Story: 9 / 16, Wide: 16 / 9 };

// 75 · Edit photo (free): text, colours, crop
export default function EditPhoto() {
  const { c } = useStore();
  const { tab: t } = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'Text' | 'Colours' | 'Crop'>((t as any) ?? 'Text');
  const [text, setText] = useState('New: Glow serum');
  const [col, setCol] = useState(colours[0]);
  const [crop, setCrop] = useState('Portrait');
  return (
    <Screen header={<AppBar title="Edit photo" />} footer={<Btn label="Save changes" onPress={() => router.back()} />}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ height: 330, aspectRatio: crops[crop], maxWidth: '100%', borderRadius: 14, overflow: 'hidden' }}>
          <Image source={img.firstResult} style={{ flex: 1 }} contentFit="cover" />
          {text ? <Text style={{ position: 'absolute', left: 14, right: 14, top: 16, fontFamily: font.headBold, fontSize: 24, color: col, textShadowColor: c.scrim, textShadowRadius: 6 }}>{text}</Text> : null}
        </View>
      </View>
      <Segmented
        options={[
          { key: 'Text', label: 'Text' },
          { key: 'Colours', label: 'Colours' },
          { key: 'Crop', label: 'Crop' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'Text' ? (
        <>
          <Label>Your text (optional)</Label>
          <TextInput value={text} onChangeText={setText} style={{ fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 52 }} />
        </>
      ) : tab === 'Colours' ? (
        <>
          <Label>Text colour · from your brand kit</Label>
          <Row gap={12}>
            {colours.map((x) => (
              <Press key={x} accessibilityLabel={x} onPress={() => setCol(x)} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: x, borderWidth: col === x ? 3 : 1, borderColor: col === x ? c.primary : c.line }} />
            ))}
          </Row>
        </>
      ) : (
        <Row wrap gap={8}>
          {Object.keys(crops).map((k) => (
            <Chip key={k} label={k} selected={crop === k} onPress={() => setCrop(k)} />
          ))}
        </Row>
      )}
      <T v="small" muted center>
        Editing is free. Only a new photo uses credits.
      </T>
    </Screen>
  );
}
