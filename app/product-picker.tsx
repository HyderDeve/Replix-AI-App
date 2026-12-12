import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Check, Search, Upload } from 'lucide-react-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { img } from '@/constants/data';
import { pickPhoto } from '@/lib/pick';
import { ErrorState, SkelGrid } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { Btn, Press, Row, Sheet, T, say } from '@/components/ui';

const fan = [require('../assets/figma/photo/fan3.jpg'), require('../assets/figma/photo/fan2.jpg'), require('../assets/figma/photo/fan1.jpg')];

// 32 · Pick a product (sheet, Figma 906:2764). Search, a "new product" tile first (take a photo or pick from the
// gallery), then saved products two per row. Tap to pick, then "Use <product>". Nothing is picked when it opens.
export default function ProductPicker() {
  const { c, products: realProducts, setProductId, addProduct, devView, setDevView } = useStore();
  const all = devView === 'empty' ? [] : realProducts;
  const [q, setQ] = useState('');
  const [pick, setPick] = useState<string | null>(null);
  const products = all.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const picked = all.find((p) => p.id === pick);

  const add = async (src: 'camera' | 'library') => {
    if (src === 'camera') {
      router.back();
      router.push('/photo/check?camera=1');
      return;
    }
    const uri = await pickPhoto('library');
    if (!uri) return;
    const id = 'p' + Date.now();
    addProduct({ id, name: 'New product', desc: '', photos: 1, used: 0, image: img.serum, uri });
    setProductId(id);
    router.replace('/photo/check');
  };
  const newProduct = () =>
    say('New product', undefined, [
      { text: 'Take a photo', onPress: () => add('camera') },
      { text: 'Choose from gallery', onPress: () => add('library') },
      { text: 'Cancel', style: 'cancel' },
    ]);

  const tileW = '48.5%' as const;
  return (
    <Sheet
      title="Pick a product"
      footer={
        <Btn
          label={picked ? `Use ${picked.name}` : 'Pick a product'}
          disabled={!picked}
          onPress={() => {
            if (!picked) return;
            setProductId(picked.id);
            router.back();
          }}
        />
      }>
      <Row gap={space.sm} style={{ backgroundColor: c.card, borderRadius: 12, paddingHorizontal: space.md, height: 44 }}>
        <Search size={18} color={c.textMuted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search products" placeholderTextColor={c.textMuted} style={{ flex: 1, fontFamily: font.body, fontSize: 16, color: c.text }} />
      </Row>
      {devView === 'loading' ? <SkelGrid cols={2} n={4} h={120} labels /> : null}
      {devView === 'error' ? <ErrorState kind="offline" compact help={false} onRetry={() => setDevView('filled')} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.sm, rowGap: space.lg, display: devView === 'loading' || devView === 'error' ? 'none' : 'flex' }}>
        <Press accessibilityLabel="New product: take a photo or pick from your gallery" onPress={newProduct} style={{ width: tileW, gap: 6 }}>
          <View style={{ height: 120, borderRadius: 10, backgroundColor: c.card, overflow: 'hidden', alignItems: 'center' }}>
            <View style={{ width: 90, height: 60, marginTop: 14 }}>
              {fan.map((f, i) => (
                <Image key={i} source={f} style={{ position: 'absolute', left: i * 22, top: i === 1 ? 0 : 3, width: 42, height: 52, borderRadius: 5, transform: [{ rotate: `${(i - 1) * 8}deg` }] }} contentFit="cover" />
              ))}
              <LinearGradient pointerEvents="none" colors={[c.card + '00', c.card]} style={{ position: 'absolute', left: -4, right: -4, top: 24, height: 40 }} />
            </View>
            <View style={{ position: 'absolute', bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 0.6, borderColor: c.textDisabled, borderRadius: 30, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Upload size={13} color={c.text} />
              <Text style={{ fontFamily: font.headReg, fontSize: 13, color: c.text }}>Upload image</Text>
            </View>
          </View>
          <View>
            <T v="small" color={c.text}>
              New product
            </T>
            <T v="tiny">Take a photo or pick from your gallery</T>
          </View>
        </Press>
        {products.map((p) => {
          const on = pick === p.id;
          return (
            <Press key={p.id} accessibilityLabel={p.name} accessibilityState={{ selected: on }} onPress={() => setPick(p.id)} style={{ width: tileW, gap: 6 }}>
              <View>
                <Image source={p.uri ? { uri: p.uri } : p.image} style={{ width: '100%', height: 120, borderRadius: 10, borderWidth: on ? 2.5 : 0, borderColor: c.primaryDark }} contentFit="cover" />
                {on ? (
                  <View style={{ position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: c.primaryDark, alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={14} color={c.onPrimary} strokeWidth={3} />
                  </View>
                ) : null}
              </View>
              <View>
                <T v="small" color={c.text} numberOfLines={1}>
                  {p.name}
                </T>
                <T v="tiny">{p.photos === 1 ? '1 photo' : `${p.photos} photos`}</T>
              </View>
            </Press>
          );
        })}
      </View>
      {devView !== 'loading' && devView !== 'error' && all.length > 0 && products.length === 0 ? <T soft>No products match “{q}”.</T> : null}
    </Sheet>
  );
}
