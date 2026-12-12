import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { img } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { Btn, Logo, Press } from '@/components/ui';

// 1 · Welcome (Figma 906:1190). Full-bleed photo, white logo, "Log in" top right, white button.
export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { c } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: c.mediaBg }}>
      <StatusBar style="light" />
      <Image source={img.welcome} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient colors={[c.scrimSoft, 'transparent']} locations={[0, 0.2]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['transparent', c.scrim, c.scrimStrong]} locations={[0.45, 0.68, 1]} style={StyleSheet.absoluteFill} />

      <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Long-press the logo to skip straight into the app while testing. */}
        <Pressable onLongPress={() => router.replace('/(tabs)')} delayLongPress={600}>
          <Logo height={34} white />
        </Pressable>
        <Press onPress={() => router.push('/paywall/login')} hitSlop={10}>
          <Text style={{ fontFamily: font.bodyMed, fontSize: 17, color: c.onMedia, textDecorationLine: 'underline' }}>Log in</Text>
        </Press>
      </View>

      <View style={{ flex: 1 }} />

      <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 16) + 10, gap: 10 }}>
        <Text style={{ fontFamily: font.head, fontSize: 34, lineHeight: 38, letterSpacing: -1.2, color: c.onMedia, textAlign: 'center' }}>
          One product photo.{'\n'}Every ad you need.
        </Text>
        <Text style={{ fontFamily: font.body, fontSize: 16, lineHeight: 22, color: c.onMediaSoft, textAlign: 'center', marginBottom: 22 }}>
          Studio photoshoots, ready-to-run ads and video ads, made from your phone in minutes.
        </Text>
        <Btn label="Continue" variant="white" onPress={() => router.push('/onboarding/q1')} />
      </View>
    </View>
  );
}
