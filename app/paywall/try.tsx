import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Check } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { BackButton, Btn } from '@/components/ui';

// 10 · Try it free (Figma 906:2116). Full-bleed photo, dark fade at the bottom, white title.
// ✕ → 12 paywall, "Start my free week" → 11 reminder.
export default function TryFree() {
  const { c } = useStore();
  const insets = useSafeAreaInsets();
  // The ✕ appears after 3 seconds and stays quiet (Apple allows a delay; it must still be there).
  const [fade] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, delay: 3000, useNativeDriver: true }).start();
  }, [fade]);
  return (
    <View style={{ flex: 1, backgroundColor: c.mediaBg }}>
      <StatusBar style="light" />
      <Image source={require('../../assets/figma/try/bg.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient colors={[c.scrimStrong, 'transparent']} locations={[0, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 200 }} pointerEvents="none" />
      <LinearGradient colors={['transparent', c.scrim, c.mediaBg]} locations={[0, 0.35, 0.65]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' }} pointerEvents="none" />
      <Animated.View style={{ position: 'absolute', top: insets.top + 10, right: 16, opacity: fade.interpolate({ inputRange: [0, 1], outputRange: [0, 0.7] }) }}>
        <BackButton icon="close" onImage onPress={() => router.push('/paywall')} />
      </Animated.View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 16) + 8, gap: space.lg, alignItems: 'center' }}>
        <Text style={{ fontFamily: font.head, fontSize: 38, lineHeight: 44, letterSpacing: -1.5, color: c.onMedia, textAlign: 'center' }}>Try Replix Pro free for 7 days</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Check size={18} color={c.onMedia} strokeWidth={2.5} />
          <Text style={{ fontFamily: font.tight, fontSize: 15, color: c.onMedia }}>No payment due now</Text>
        </View>
        <Btn label="Start my free week" onPress={() => router.push('/paywall/reminder')} style={{ alignSelf: 'stretch' }} />
      </View>
    </View>
  );
}
