import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, TextInput } from 'react-native';

import { img } from '@/constants/data';
import { pickPhoto } from '@/lib/pick';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Label, Press, Screen, T } from '@/components/ui';

// 35 · Add product
export default function NewProduct() {
  const { c, addProduct } = useStore();
  const [photos, setPhotos] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const input = { fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 52 };
  const add = async () => {
    const uri = await pickPhoto('library');
    if (uri) setPhotos([...photos, uri]);
  };
  return (
    <Screen
      header={<AppBar title="Add product" credits={false} />}
      footer={
        <Btn
          label="Save product"
          disabled={!name}
          onPress={() => {
            addProduct({ id: 'p' + Date.now(), name, desc, price, photos: Math.max(1, photos.length), used: 0, image: img.serum, uri: photos[0] });
            router.back();
          }}
        />
      }>
      <Label>Photos ({photos.length})</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {photos.map((u) => (
          <Image key={u} source={{ uri: u }} style={{ width: 100, height: 120, borderRadius: 12 }} />
        ))}
        <Press accessibilityLabel="Add photo" onPress={add} style={{ width: 100, height: 120, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
          <Plus size={24} color={c.textSoft} />
        </Press>
      </ScrollView>
      <T v="small" muted>
        Plain background works best. The first photo is the main one.
      </T>
      <Label>Name</Label>
      <TextInput value={name} onChangeText={setName} placeholder="e.g. Serum bottle" placeholderTextColor={c.textMuted} style={input} />
      <Label>What is it? (used to write your ads)</Label>
      <TextInput value={desc} onChangeText={setDesc} multiline placeholder="e.g. Vitamin C face serum in a 30 ml glass bottle" placeholderTextColor={c.textMuted} style={[input, { height: 90, paddingTop: 12, textAlignVertical: 'top' }]} />
      <Label>Price (optional)</Label>
      <TextInput value={price} onChangeText={setPrice} placeholder="e.g. $24" placeholderTextColor={c.textMuted} style={input} />
    </Screen>
  );
}
