import { Image } from 'expo-image';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, PanResponder, Text, View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';

// Before / after slider: drag the handle to compare the original photo with the result.
// Plays a short "peek" on first show so people know it can be dragged.
export function BeforeAfter({ before, after, height = 420, radius = 20 }: { before: any; after: any; height?: number; radius?: number }) {
  const { c } = useStore();
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(0.5));
  const start = useRef(0.5);
  const wRef = useRef(0);

  useEffect(() => {
    if (!w) return;
    Animated.sequence([
      Animated.delay(500),
      Animated.timing(x, { toValue: 0.25, duration: 600, useNativeDriver: false }),
      Animated.timing(x, { toValue: 0.72, duration: 700, useNativeDriver: false }),
      Animated.timing(x, { toValue: 0.5, duration: 500, useNativeDriver: false }),
    ]).start();
  }, [w, x]);

  // eslint-disable-next-line react-hooks/refs -- refs are only read inside the gesture callbacks
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        x.stopAnimation((v) => {
          start.current = v;
        });
      },
      onPanResponderMove: (_, g) => {
        if (!wRef.current) return;
        x.setValue(Math.min(0.97, Math.max(0.03, start.current + g.dx / wRef.current)));
      },
    }),
  );
  const onLayout = (e: LayoutChangeEvent) => {
    wRef.current = e.nativeEvent.layout.width;
    setW(e.nativeEvent.layout.width);
  };

  const left = x.interpolate({ inputRange: [0, 1], outputRange: [0, w || 1] });
  const label = (t: string, side: 'l' | 'r') => (
    <View style={{ position: 'absolute', top: 12, [side === 'l' ? 'left' : 'right']: 12, backgroundColor: c.scrim, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ fontFamily: font.bodySemi, fontSize: 13, color: c.onMedia }}>{t}</Text>
    </View>
  );

  return (
    <View onLayout={onLayout} {...pan.panHandlers} style={{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: c.cardAlt }}>
      <Image source={after} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w || '100%' }} contentFit="cover" />
      {label('After', 'r')}
      <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: left, overflow: 'hidden' }}>
        <Image source={before} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w || '100%' }} contentFit="cover" />
        {label('Before', 'l')}
      </Animated.View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, width: 3, marginLeft: -1.5, left, backgroundColor: c.onMedia }} />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: height / 2 - 22,
          left,
          marginLeft: -22,
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: c.mediaChip,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: c.shadow,
          shadowOpacity: 0.2,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 4,
        }}>
        <ChevronLeft size={16} color={c.onMediaChip} strokeWidth={2.5} />
        <ChevronRight size={16} color={c.onMediaChip} strokeWidth={2.5} />
      </Animated.View>
    </View>
  );
}
