import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { img } from '@/constants/data';
import { pickPhoto } from '@/lib/pick';
import { useStore } from '@/hooks/useStore';
import { openTool, ToolKey, toolInfo } from '@/lib/tools';
import { Btn, Chip, PhotoSourceCards, Press, ProBadge, Row, Sheet, T } from '@/components/ui';

const order: ToolKey[] = ['photoshoot', 'ad', 'video', 'concept', 'ugc', 'removebg'];
const short: Record<string, string> = { photoshoot: 'Photoshoot', ad: 'Ad', video: 'Product video', concept: 'Concept ad', ugc: 'UGC ad', removebg: 'Remove background' };

// 18 · Start from a photo (sheet). Pick a photo, pick what to make, Continue opens that tool with the photo filled in.
export default function Start() {
  const { c, plan, products, productId, setProductId, addProduct } = useStore();
  const [tool, setTool] = useState<ToolKey | null>(null);

  const fromPicker = async (src: 'camera' | 'library') => {
    const uri = await pickPhoto(src);
    if (!uri) return;
    const id = 'p' + Date.now();
    addProduct({ id, name: 'New product', desc: '', photos: 1, used: 0, image: img.serum, uri });
    setProductId(id);
    router.replace(tool ? '/photo/check?next=' + tool : '/photo/check');
  };

  return (
    <Sheet
      title="Start from a photo"
      footer={
        <Btn
          label={tool ? 'Continue' : 'Pick what to make'}
          disabled={!tool}
          onPress={() => {
            if (!tool) return;
            router.back();
            setTimeout(() => openTool(tool, plan), 50);
          }}
        />
      }>
      <PhotoSourceCards onCamera={() => fromPicker('camera')} onLibrary={() => fromPicker('library')} />
      <T v="h3">Recent</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {products.map((p) => (
          <Press key={p.id} accessibilityLabel={p.name} onPress={() => setProductId(p.id)}>
            <Image source={p.uri ? { uri: p.uri } : p.image} style={{ width: 90, height: 90, borderRadius: 12, borderWidth: productId === p.id ? 3 : 0, borderColor: c.primaryDark }} />
          </Press>
        ))}
      </ScrollView>
      <T v="h3">What do you want to make?</T>
      <Row wrap gap={8}>
        {order.map((k) => (
          <Chip key={k} label={short[k]} selected={tool === k} onPress={() => setTool(k)} icon={toolInfo[k].pro && plan === 'free' ? <ProBadge small /> : undefined} />
        ))}
      </Row>
    </Sheet>
  );
}
