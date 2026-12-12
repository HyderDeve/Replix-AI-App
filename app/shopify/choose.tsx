import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { img } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Card, Press, Row, Screen, T } from '@/components/ui';

const found = [
  { id: 's1', name: 'Vitamin C serum', photos: 3, image: img.serum },
  { id: 's2', name: 'Night cream', photos: 2, image: img.sample2 },
  { id: 's3', name: 'Tinted lip oil', photos: 1, image: img.sample3 },
  { id: 's4', name: 'Holiday gift set', photos: 4, image: img.sample1 },
];

// 72 · Import from Shopify (choose products)
export default function ShopifyChoose() {
  const { c, addProduct } = useStore();
  const [sel, setSel] = useState(['s1', 's2', 's3']);
  return (
    <Screen
      header={<AppBar title="Choose products" credits={false} />}
      footer={
        <Btn
          label={`Import ${sel.length} product${sel.length === 1 ? '' : 's'}`}
          disabled={!sel.length}
          onPress={() => {
            found.filter((f) => sel.includes(f.id)).forEach((f) => addProduct({ id: f.id + Date.now(), name: f.name, desc: 'From Shopify', photos: f.photos, used: 0, image: f.image }));
            router.back();
          }}
        />
      }>
      <Row style={{ justifyContent: 'space-between' }}>
        <T soft>Found 24 products in Glow Co.</T>
        <Press onPress={() => setSel(sel.length === found.length ? [] : found.map((f) => f.id))}>
          <T v="bodyMed" color={c.link}>
            {sel.length === found.length ? 'Clear' : 'Select all'}
          </T>
        </Press>
      </Row>
      {found.map((f) => {
        const on = sel.includes(f.id);
        return (
          <Card key={f.id} onPress={() => setSel(on ? sel.filter((x) => x !== f.id) : [...sel, f.id])} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 }}>
            <Image source={f.image} style={{ width: 56, height: 56, borderRadius: 10 }} />
            <View style={{ flex: 1 }}>
              <T v="label">{f.name}</T>
              <T v="small" muted>
                From Shopify · {f.photos} photo{f.photos === 1 ? '' : 's'}
              </T>
            </View>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {on ? <Check size={15} color={c.onPrimary} strokeWidth={3} /> : null}
            </View>
          </Card>
        );
      })}
      <T v="small" muted>
        Photos, names and descriptions come in. You can edit them later.
      </T>
    </Screen>
  );
}
