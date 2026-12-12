import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, CircleAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { img } from '@/constants/data';
import { pickPhoto } from '@/lib/pick';
import { useStore } from '@/hooks/useStore';
import { space } from '@/constants/theme';
import { openTool, ToolKey } from '@/lib/tools';
import { AppBar, Btn, Card, Row, Screen, Segmented, T } from '@/components/ui';

// 31 · Check your photo. Opens after Take photo / Upload. ?camera=1 opens the camera first (Retake).
export default function CheckPhoto() {
  const { c, product, plan, addProduct, setProductId } = useStore();
  const { camera, next } = useLocalSearchParams<{ camera?: string; next?: string }>();
  const [view, setView] = useState<'orig' | 'nobg'>('orig');

  const retake = async () => {
    const uri = await pickPhoto('camera');
    if (!uri) return;
    const id = 'p' + Date.now();
    addProduct({ ...product, id, uri, photos: 1, used: 0 });
    setProductId(id);
  };

  useEffect(() => {
    if (camera) retake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Screen
      header={<AppBar title="Check your photo" />}
      footer={
        <View style={{ gap: space.md }}>
          <Btn
            label="Use this photo"
            onPress={() => {
              router.back();
              if (next) setTimeout(() => openTool(next as ToolKey, plan), 50);
            }}
          />
          <Btn label="Retake" variant="secondary" onPress={retake} />
        </View>
      }>
      <View style={{ height: 340, borderRadius: 18, overflow: 'hidden', backgroundColor: view === 'nobg' ? c.cutoutBg : c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={product.uri ? { uri: product.uri } : product.image ?? img.serum} style={view === 'nobg' ? { width: '70%', height: '80%' } : { width: '100%', height: '100%' }} contentFit={view === 'nobg' ? 'contain' : 'cover'} />
      </View>
      {/* Figma 31: the Original / No background switch sits under the photo. */}
      <Segmented
        options={[
          { key: 'orig', label: 'Original' },
          { key: 'nobg', label: 'No background' },
        ]}
        value={view}
        onChange={setView}
      />
      <Card style={{ gap: 10 }}>
        <T v="label">Photo check</T>
        <Row gap={8}>
          <Check size={16} color={c.success} strokeWidth={3} />
          <T v="small">Sharp</T>
        </Row>
        <Row gap={8}>
          <Check size={16} color={c.success} strokeWidth={3} />
          <T v="small">Whole product in frame</T>
        </Row>
        <Row gap={8}>
          <CircleAlert size={16} color={c.warn} />
          <T v="small">A bit dark · we'll brighten it for you</T>
        </Row>
      </Card>
    </Screen>
  );
}
