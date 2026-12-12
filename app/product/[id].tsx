import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ImagePlus, Plus, Trash2 } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { EmptyState, ErrorState, SkelGrid } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { space } from '@/constants/theme';
import { AppBar, Btn, Grid, Label, Press, Screen, T } from '@/components/ui';

// 34 · Product detail
export default function ProductDetail() {
  const { c, products, library, setProductId, devView, setDevView } = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = products.find((x) => x.id === id) ?? products[0];
  if (!p) return null;
  const made = devView === 'empty' ? [] : library.filter((i) => i.product === p.name && !i.making);
  const src = p.uri ? { uri: p.uri } : p.image;
  return (
    <Screen
      header={
        <AppBar
          title=""
          credits={false}
          right={
            <Press accessibilityLabel="Delete product" hitSlop={10} onPress={() => router.push(`/product/delete?id=${p.id}`)}>
              <Trash2 size={22} color={c.danger} />
            </Press>
          }
        />
      }
      footer={
        <Btn
          label="Make something with this product"
          onPress={() => {
            setProductId(p.id);
            router.push('/start');
          }}
        />
      }>
      {/* Figma 34: big main photo, then name and description. */}
      <Image source={src} style={{ height: 300, borderRadius: 16, backgroundColor: c.cardAlt }} contentFit="cover" />
      <View style={{ gap: space.xs }}>
        <T v="h2">{p.name}</T>
        <T soft>{p.desc || 'No description yet. Add one so we can write better ads.'}</T>
      </View>
      <Label>Photos ({p.photos})</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {Array.from({ length: p.photos }).map((_, i) => (
          <Image key={i} source={src} style={{ width: 72, height: 72, borderRadius: 10, opacity: i ? 0.85 : 1 }} />
        ))}
        <Press accessibilityLabel="Add photo" onPress={() => router.push('/photo/check?camera=1')} style={{ width: 72, height: 72, borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
          <Plus size={24} color={c.textSoft} />
        </Press>
      </ScrollView>
      <Label>Made with this product{devView === 'loading' || devView === 'error' ? '' : ` (${made.length})`}</Label>
      {devView === 'loading' ? (
        <SkelGrid cols={3} n={3} h={140} gap={6} />
      ) : devView === 'error' ? (
        <View style={{ backgroundColor: c.card, borderRadius: 14 }}>
          <ErrorState kind="offline" compact help={false} onRetry={() => setDevView('filled')} />
        </View>
      ) : made.length ? (
        <Grid cols={3} gap={6}>
          {made.slice(0, 6).map((it) => (
            <Press key={it.id} onPress={() => router.push(`/library/${it.id}`)} style={{ flex: 1, height: 140, borderRadius: 10, overflow: 'hidden' }}>
              <Image source={it.image} style={{ flex: 1 }} contentFit="cover" />
            </Press>
          ))}
        </Grid>
      ) : (
        <View style={{ backgroundColor: c.card, borderRadius: 14 }}>
          <EmptyState compact icon={ImagePlus} title="Nothing made yet" text="Photos, ads and videos you make with this product show up here." action="Make something" onPress={() => { setProductId(p.id); router.push('/start'); }} />
        </View>
      )}
    </Screen>
  );
}
