import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Camera, ImageUp, ScanFace, Sun, User } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { characters } from '@/constants/catalog';
import { pickPhoto } from '@/lib/pick';
import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { AppBar, Btn, Card, Label, PhotoSourceCards, Row, Screen, Segmented, Switcher, T, say } from '@/components/ui';

const tips = [
  { icon: ScanFace, text: 'Face forward' },
  { icon: Sun, text: 'Good light' },
  { icon: User, text: 'Just one person' },
];

// 53 · New character. Take a selfie or pick a face photo (needs the consent switch), or describe a person.
export default function Character() {
  const { c } = useStore();
  const [mode, setMode] = useState<'photo' | 'describe'>('photo');
  const [uri, setUri] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [ok, setOk] = useState(false);
  const ready = !!name.trim() && (mode === 'photo' ? !!uri && ok : desc.trim().length > 5);
  const noName = !name.trim() ? 'Add a name' : null;
  const need = mode === 'photo' ? (!uri ? 'Add a face photo' : !ok ? 'Confirm you can use this face' : noName) : desc.trim().length <= 5 ? 'Describe them' : noName;
  const input = { fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 52 };
  const get = async (src: 'camera' | 'library') => {
    const u = await pickPhoto(src, true);
    if (u) setUri(u);
  };

  return (
    <Screen
      header={<AppBar title="New character" credits={false} />}
      footer={
        <Btn
          label={need ?? 'Save character'}
          disabled={!ready}
          onPress={() => {
            say(`${name.trim()} saved`, 'Use them in any UGC or concept ad.');
            router.back();
          }}
        />
      }>
      <T soft>Save a person once and use the same face in every ad.</T>
      <Segmented
        options={[
          { key: 'photo', label: 'From a photo' },
          { key: 'describe', label: 'Describe' },
        ]}
        value={mode}
        onChange={setMode}
      />
      {mode === 'photo' ? (
        <View style={{ gap: space.lg }}>
          {uri ? (
            <View style={{ alignItems: 'center', gap: space.md }}>
              <Image source={{ uri }} style={{ width: 200, height: 250, borderRadius: 18, backgroundColor: c.cardAlt }} contentFit="cover" />
              <Row gap={space.sm}>
                <Btn label="Retake" variant="secondary" small icon={<Camera size={16} color={c.text} />} onPress={() => get('camera')} />
                <Btn label="Choose another" variant="secondary" small icon={<ImageUp size={16} color={c.text} />} onPress={() => get('library')} />
              </Row>
            </View>
          ) : (
            <PhotoSourceCards
              images={[characters[1].image, characters[0].image, characters[2].image]}
              cameraLabel="Take a selfie"
              uploadLabel="Choose photo"
              onCamera={() => get('camera')}
              onLibrary={() => get('library')}
            />
          )}
          <Row style={{ justifyContent: 'space-between' }}>
            {tips.map(({ icon: Icon, text }) => (
              <Row key={text} gap={6}>
                <Icon size={16} color={c.textSoft} />
                <T v="small" soft>
                  {text}
                </T>
              </Row>
            ))}
          </Row>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ flex: 1, gap: 2 }}>
              <T v="label">I can use this person's face</T>
              <T v="small" muted>
                It's you, or they said yes.
              </T>
            </View>
            <Switcher value={ok} onChange={setOk} />
          </Card>
        </View>
      ) : (
        <View style={{ gap: space.sm }}>
          <Label>Describe them</Label>
          <TextInput
            value={desc}
            onChangeText={setDesc}
            multiline
            placeholder="e.g. Woman in her late 20s, curly dark hair, warm smile, casual clothes"
            placeholderTextColor={c.textMuted}
            style={[input, { height: 110, paddingTop: 12, textAlignVertical: 'top' }]}
          />
        </View>
      )}
      <View style={{ gap: space.sm }}>
        <Label>Name</Label>
        <TextInput value={name} onChangeText={setName} placeholder="e.g. Maya" placeholderTextColor={c.textMuted} style={input} />
      </View>
    </Screen>
  );
}
