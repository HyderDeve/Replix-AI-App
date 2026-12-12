import { Image } from 'expo-image';
import { Plus, X } from 'lucide-react-native';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { img } from '@/constants/data';
import { pickPhoto } from '@/lib/pick';
import { CreditsNotice } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { pad, radius, space } from '@/constants/theme';
import { Btn, Label, Press, T } from '@/components/ui';
import { LoopVideo, VideoTemplate } from '@/components/video';

// Bottom sheet that opens when you tap a template (UGC creator ad, Product video).
// Top: the template playing. Then pick the product right here, the few options, and Generate.
export function GenSheet({ tpl, onClose, children, cta, disabled, onGenerate }: { tpl: VideoTemplate | null; onClose: () => void; children?: React.ReactNode; cta: string; disabled: boolean; onGenerate: () => void }) {
  const { c } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!tpl} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={onClose} />
        <View
          style={{
            backgroundColor: c.bg,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            maxHeight: '88%',
            paddingBottom: Math.max(insets.bottom, 16) + 4,
          }}>
          <View style={{ alignItems: 'center', paddingTop: 10 }}>
            <View
              style={{
                width: 40,
                height: 5,
                borderRadius: 3,
                backgroundColor: c.line,
              }}
            />
          </View>
          {tpl ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: space.md,
                paddingHorizontal: pad,
                paddingTop: space.md,
              }}>
              <LoopVideo
                source={tpl.video}
                poster={tpl.poster}
                style={{
                  width: 56,
                  height: 72,
                  borderRadius: 10,
                  overflow: 'hidden',
                }}
              />
              <T v="h2" style={{ flex: 1 }} numberOfLines={2}>
                {tpl.name}
              </T>
              <Press
                accessibilityLabel="Close"
                hitSlop={10}
                onPress={onClose}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: c.card,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <X size={18} color={c.text} />
              </Press>
            </View>
          ) : null}
          <ScrollView contentContainerStyle={{ padding: pad, gap: space.lg }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <CreditsNotice />
            <ProductStrip />
            {children}
          </ScrollView>
          <View style={{ paddingHorizontal: pad }}>
            <Btn label={cta} disabled={disabled} onPress={onGenerate} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Your products in one row. Tap to use one; "+" adds one from the gallery. Nothing is picked for you.
export function ProductStrip() {
  const { c, products, productId, setProductId, addProduct } = useStore();
  const add = async () => {
    const uri = await pickPhoto('library');
    if (!uri) return;
    const id = 'p' + Date.now();
    addProduct({
      id,
      name: 'New product',
      desc: '',
      photos: 1,
      used: 0,
      image: img.serum,
      uri,
    });
    setProductId(id);
  };
  return (
    <View style={{ gap: space.sm }}>
      <Label>Your product</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad }} contentContainerStyle={{ paddingHorizontal: pad, gap: space.sm }}>
        <Press accessibilityLabel="Add a product from your gallery" onPress={add} style={{ width: 72, gap: 6 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 12,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: c.line,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Plus size={22} color={c.text} />
          </View>
          <T v="tiny" center numberOfLines={1}>
            Add
          </T>
        </Press>
        {products.map((p) => {
          const on = productId === p.id;
          return (
            <Press key={p.id} accessibilityLabel={p.name} accessibilityState={{ selected: on }} onPress={() => setProductId(p.id)} style={{ width: 72, gap: 6 }}>
              <Image
                source={p.uri ? { uri: p.uri } : p.image}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 12,
                  borderWidth: on ? 2.5 : 0,
                  borderColor: c.primaryDark,
                  backgroundColor: c.cardAlt,
                }}
                contentFit="cover"
              />
              <T v="tiny" center numberOfLines={1} color={on ? c.text : c.textSoft}>
                {p.name}
              </T>
            </Press>
          );
        })}
      </ScrollView>
    </View>
  );
}
