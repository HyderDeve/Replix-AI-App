import React from 'react';
import { BlurView } from 'expo-blur';
import { router, Tabs } from 'expo-router';
import { Camera, House, Images, Palette, WandSparkles } from 'lucide-react-native';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { Press } from '@/components/ui';

const icons = { index: House, tools: WandSparkles, library: Images, brand: Palette } as const;
const labels = { index: 'Home', tools: 'Tools', library: 'Library', brand: 'Brand kit' } as const;

// Glass tab bar with the floating "Start from a photo" button above it (sheet 18).
type BarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

function GlassBar({ state }: BarProps) {
  const { c, isDark } = useStore();
  const insets = useSafeAreaInsets();
  // iOS-style selection: one soft capsule behind the whole tab (icon + label) that slides between tabs.
  const [w, setW] = React.useState(0);
  const [x] = React.useState(() => new Animated.Value(state.index));
  React.useEffect(() => {
    Animated.spring(x, { toValue: state.index, useNativeDriver: true, bounciness: 6, speed: 14 }).start();
  }, [state.index, x]);
  const tabW = w ? (w - 12) / 4 : 0;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingBottom: Math.max(insets.bottom, 12), gap: 12 }} pointerEvents="box-none">
      <Press onPress={() => router.push('/start')} style={[styles.fab, { backgroundColor: c.primaryDark, shadowColor: c.shadow }]}>
        <Camera size={20} color={c.onPrimary} />
        <Text style={{ color: c.onPrimary, fontFamily: font.head, fontSize: 17 }}>Start from a photo</Text>
      </Press>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[styles.bar, { borderColor: c.tabBarBorder, shadowColor: c.shadow }]}>
        {Platform.OS === 'android' ? (
          // Android: frosted (near-solid) look. Real blur on Android needs the whole screen wrapped and is slow on cheaper phones.
          <View style={[StyleSheet.absoluteFill, { backgroundColor: c.tabBar }]} />
        ) : (
          <>
            <BlurView intensity={40} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: c.tabBar }]} />
          </>
        )}
        {tabW ? (
          <Animated.View
            style={{
              position: 'absolute',
              left: 6,
              top: 6,
              bottom: 6,
              width: tabW,
              borderRadius: 30,
              backgroundColor: c.cardAlt, // neutral pill behind the selected tab (blue is for actions only)
              transform: [{ translateX: Animated.multiply(x, tabW) }],
            }}
          />
        ) : null}
        {state.routes.map((r: { key: string; name: string }, i: number) => {
          const on = state.index === i;
          const Icon = icons[r.name as keyof typeof icons];
          if (!Icon) return null;
          return (
            <Press
              key={r.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={labels[r.name as keyof typeof labels]}
              onPress={() => router.navigate((r.name === 'index' ? '/(tabs)' : `/(tabs)/${r.name}`) as never)}
              style={styles.tab}>
              <Icon size={24} color={on ? c.text : c.textSoft} strokeWidth={on ? 2.2 : 1.7} />
              <Text style={{ fontFamily: on ? font.bodySemi : font.bodyMed, fontSize: 12, color: on ? c.text : c.textSoft }}>{labels[r.name as keyof typeof labels]}</Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <GlassBar {...p} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="tools" />
      <Tabs.Screen name="library" />
      <Tabs.Screen name="brand" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  fab: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 22, height: 54, borderRadius: 27, shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  bar: { flexDirection: 'row', width: '90%', maxWidth: 420, height: 68, borderRadius: 34, overflow: 'hidden', borderWidth: 1, alignItems: 'center', paddingHorizontal: 6, shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
  tab: { alignItems: 'center', justifyContent: 'center', gap: 3, flex: 1, height: 56 },
});
