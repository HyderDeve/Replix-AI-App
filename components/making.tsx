import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react-native';
import { ActivityIndicator, Animated, Easing, Text, View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { T } from '@/components/ui';

// Shared "making it" body: picture with a shimmer, a progress bar and the step list.
// Sample mode: the steps tick by on a timer and onDone fires. Live: pass `progress` (0–1, from the
// server's job); the steps and bar follow it and the screen itself decides when it's done.
export function MakingBody({
  image,
  title,
  sub,
  steps,
  ms = 4500,
  onDone,
  progress: live,
}: {
  image: any;
  title: string;
  sub: string;
  steps: string[];
  ms?: number;
  onDone?: () => void;
  progress?: number;
}) {
  const { c } = useStore();
  const [active, setActive] = useState(0);
  const [shimmer] = useState(() => new Animated.Value(0));
  const [progress] = useState(() => new Animated.Value(0));

  const following = live !== undefined;
  useEffect(() => {
    if (!following) return;
    const p = Math.max(0.04, Math.min(1, live));
    Animated.timing(progress, { toValue: p, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [following, live, progress]);
  useEffect(() => {
    Animated.loop(Animated.timing(shimmer, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true })).start();
    if (following) return;
    Animated.timing(progress, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start();
    const per = ms / steps.length;
    const timers = steps.map((_, i) => setTimeout(() => setActive(i + 1), per * (i + 1)));
    const done = setTimeout(() => onDone?.(), ms + 400);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live: the step follows the server's progress; sample mode: the timer.
  const step = following ? Math.min(steps.length - 1, Math.floor(Math.max(0.04, Math.min(1, live)) * steps.length)) : active;
  return (
    <View style={{ gap: space.xl }}>
      <View style={{ height: 340, borderRadius: 10, overflow: 'hidden', backgroundColor: c.cardAlt }}>
        <Image source={image} style={{ flex: 1 }} contentFit="cover" />
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 160,
            transform: [{ translateX: shimmer.interpolate({ inputRange: [0, 1], outputRange: [-200, 460] }) }],
          }}>
          <LinearGradient colors={['transparent', c.shimmer, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
        </Animated.View>
      </View>
      <View style={{ gap: space.md }}>
        <T v="h1">{title}</T>
        {/* Figma 8: each step is its own row. Done = filled tick, now = spinner, later = empty ring. */}
        {steps.map((s, i) => {
          const done = i < step;
          const now = i === step;
          return (
            <View key={s} style={{ height: 49, borderRadius: 10, backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 13 }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.primaryDark : 'transparent', borderWidth: done || now ? 0 : 2, borderColor: c.line }}>
                {done ? <Check size={14} color={c.onPrimary} strokeWidth={3} /> : now ? <ActivityIndicator size="small" color={c.primaryDark} /> : null}
              </View>
              <Text style={{ flex: 1, fontFamily: font.tight, fontSize: 15, lineHeight: 19, color: done || now ? c.text : c.textSoft }}>{s}</Text>
            </View>
          );
        })}
      </View>
      <View style={{ gap: space.md }}>
        <View style={{ height: 7, borderRadius: 4, backgroundColor: c.line, overflow: 'hidden' }}>
          <Animated.View style={{ height: 7, borderRadius: 4, backgroundColor: c.primaryDark, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
        </View>
        <Text style={{ fontFamily: font.tightMed, fontSize: 13, color: c.textMuted }}>{sub}</Text>
      </View>
    </View>
  );
}
