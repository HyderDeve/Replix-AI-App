import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { RefreshCw } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { img } from '@/constants/data';
import { pickPhoto } from '@/lib/pick';
import { useStore } from '@/hooks/useStore';
import { font, light } from '@/constants/theme';

// 5 · Camera ask (Figma 906:1574). The camera view, dimmed, with a small iOS-style alert that explains
// why before the phone shows its own permission prompt. Text is only in the alert, not across the page.
export default function CameraAsk() {
  const { c, addProduct, setProductId } = useStore();
  const insets = useSafeAreaInsets();
  const allow = async () => {
    const uri = await pickPhoto('camera');
    if (!uri) return;
    addProduct({ id: 'mine', name: 'Your product', desc: '', photos: 1, used: 0, image: img.serum, uri });
    setProductId('mine');
    router.replace('/onboarding/what');
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.mediaBg }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 64 }}>
        <View accessibilityRole="alert" style={{ width: '100%', maxWidth: 270, borderRadius: 14, backgroundColor: c.cardAlt, overflow: 'hidden' }}>
          <View style={{ paddingHorizontal: 18, paddingTop: 20, paddingBottom: 18, gap: 8 }}>
            <Text style={{ fontFamily: font.head, fontSize: 17, lineHeight: 22, color: c.text, textAlign: 'center' }}>Shoot products straight from your phone</Text>
            <Text style={{ fontFamily: font.body, fontSize: 13, lineHeight: 18, color: c.textSoft, textAlign: 'center' }}>
              Snap a product and Replix turns it into a studio photo. Photos stay private to your account.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: c.line }}>
            <Pressable accessibilityRole="button" onPress={allow} style={{ flex: 1, height: 46, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: font.bodySemi, fontSize: 16, color: c.link }}>Allow camera</Text>
            </Pressable>
            <View style={{ width: 1, backgroundColor: c.line }} />
            <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flex: 1, height: 46, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: font.body, fontSize: 16, color: c.textSoft }}>Not now</Text>
            </Pressable>
          </View>
        </View>
      </View>
      {/* Camera controls, inactive until the camera is allowed. */}
      <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: Math.max(insets.bottom, 16) + 24 }}>
        <Image source={img.serum} style={{ width: 40, height: 40, borderRadius: 6 }} contentFit="cover" />
        <View style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: c.onMedia, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: light.cardAlt }} />
        </View>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.onMedia, alignItems: 'center', justifyContent: 'center' }}>
          <RefreshCw size={20} color={c.onMediaChip} />
        </View>
      </View>
    </View>
  );
}
