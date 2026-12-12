import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Check, Lock } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleProp, Text, View, ViewStyle } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { font, pad, proGradient, proGradientDir } from '@/constants/theme';
import { FilterChip, Press, ProBadge, T } from '@/components/ui';

// Real Replix web videos (Replix-AI/public/v2/videos) so people can see what they'll get before paying.

export type VideoTemplate = { id: string; name: string; style: string; pro: boolean; video: number; poster: number; hint: string };

export const shortTemplates: VideoTemplate[] = [
  { id: 'studio-turn', name: 'Studio Turn', style: 'Studio', pro: false, video: require('../assets/video/shorts/studio-turn.mp4'), poster: require('../assets/img/catalog/short/studio-turn.webp'), hint: 'Turns slowly on a clean studio set.' },
  { id: 'floating', name: 'Floating', style: 'Floating', pro: false, video: require('../assets/video/shorts/floating.mp4'), poster: require('../assets/img/catalog/short/floating.webp'), hint: 'Floats gently in the air.' },
  { id: '360-spin', name: '360 Spin', style: '360 spin', pro: false, video: require('../assets/video/shorts/360-spin.mp4'), poster: require('../assets/img/catalog/short/360-spin.webp'), hint: 'A full turn that shows every side.' },
  { id: 'morning-light', name: 'Morning Light', style: 'Lifestyle', pro: false, video: require('../assets/video/shorts/morning-light.mp4'), poster: require('../assets/img/catalog/short/morning-light.webp'), hint: 'Soft sunlight in a real home.' },
  { id: 'dramatic-light', name: 'Dramatic Light', style: 'Dramatic light', pro: true, video: require('../assets/video/shorts/dramatic-light.mp4'), poster: require('../assets/img/catalog/short/dramatic-light.webp'), hint: 'Dark set, one strong light.' },
  { id: 'splash', name: 'Splash', style: 'Dramatic light', pro: true, video: require('../assets/video/shorts/splash.mp4'), poster: require('../assets/img/catalog/short/splash.webp'), hint: 'Water splashes around your product.' },
];
export const shortFilters = ['All', 'Studio', 'Lifestyle', 'Floating', '360 spin', 'Dramatic light'];

export const ugcTemplates: VideoTemplate[] = [
  { id: 'honest-review', name: 'Honest review', style: 'Review', pro: false, video: require('../assets/video/ugc/honest-review.mp4'), poster: require('../assets/img/catalog/ugc/honest-review.webp'), hint: 'A real person says what they think.' },
  { id: 'morning-routine', name: 'Morning routine', style: 'Tutorial', pro: false, video: require('../assets/video/ugc/morning-routine.mp4'), poster: require('../assets/img/catalog/ugc/morning-routine.webp'), hint: 'Shows how they use it every day.' },
  { id: 'first-unboxing', name: 'First unboxing', style: 'Unboxing', pro: false, video: require('../assets/video/ugc/first-unboxing.mp4'), poster: require('../assets/img/catalog/ugc/first-unboxing.webp'), hint: 'Opens the box for the first time.' },
  { id: 'gym-quick-take', name: 'Gym quick take', style: 'Review', pro: false, video: require('../assets/video/ugc/gym-quick-take.mp4'), poster: require('../assets/img/catalog/ugc/gym-quick-take.webp'), hint: 'A fast review on the go.' },
  { id: 'the-reveal', name: 'The reveal', style: 'Reveal', pro: true, video: require('../assets/video/ugc/the-reveal.mp4'), poster: require('../assets/img/catalog/ugc/the-reveal.webp'), hint: 'Builds up, then shows the product.' },
  { id: 'try-on-check', name: 'Try-on check', style: 'Try-on', pro: true, video: require('../assets/video/ugc/try-on-check.mp4'), poster: require('../assets/img/catalog/ugc/try-on-check.webp'), hint: 'Tries it on in front of the mirror.' },
];
export const ugcFilters = ['All', 'Review', 'Tutorial', 'Unboxing', 'Reveal', 'Try-on'];

export const motionChips: { id: string; name: string; hint: string; video: number }[] = [
  { id: 'auto', name: 'Auto', hint: 'Best for most products', video: require('../assets/video/chips/auto.mp4') },
  { id: 'camera-pan', name: 'Camera pan', hint: 'Glides past it', video: require('../assets/video/chips/camera-pan.mp4') },
  { id: 'zoom-in', name: 'Zoom in', hint: 'Moves in close', video: require('../assets/video/chips/zoom-in.mp4') },
  { id: 'zoom-out', name: 'Zoom out', hint: 'Pulls back wide', video: require('../assets/video/chips/zoom-out.mp4') },
  { id: 'orbit', name: 'Orbit', hint: 'Circles around it', video: require('../assets/video/chips/orbit.mp4') },
  { id: 'floating', name: 'Floating', hint: 'Floats in the air', video: require('../assets/video/chips/floating.mp4') },
];

// A muted video that loops on its own, like a GIF. Poster shows until the first frame is ready.
export function LoopVideo({ source, poster, style }: { source: number; poster?: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  // Web: the element only exists after mount, so start it again once it's on screen.
  useEffect(() => {
    player.play();
  }, [player]);
  return (
    // pointerEvents none: on phones the native video view would otherwise take the tap, so the tile never got selected.
    <View pointerEvents="none" style={[{ overflow: 'hidden', backgroundColor: c.cardAlt }, style]}>
      {poster ? <Image source={poster} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" /> : null}
      <VideoView player={player} style={{ width: '100%', height: '100%' }} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} pointerEvents="none" />
    </View>
  );
}

function Tick() {
  const { c } = useStore();
  return (
    <View style={{ position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Check size={14} color={c.onPrimary} strokeWidth={3} />
    </View>
  );
}

// Filter row + 2-column grid of playing video templates.
export function VideoTemplateGrid({
  items,
  filters,
  value,
  onPick,
}: {
  items: VideoTemplate[];
  filters: string[];
  value: string | null;
  onPick: (t: VideoTemplate) => void;
}) {
  const { c, plan } = useStore();
  const [filter, setFilterState] = useState('All');
  const list = items.filter((t) => filter === 'All' || t.style === filter);
  return (
    <View style={{ gap: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: pad, gap: 8 }}>
        {filters.map((f) => (
          <FilterChip key={f} label={f} selected={filter === f} onPress={() => setFilterState(f)} />
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {list.map((t) => {
          const on = value === t.id;
          const locked = t.pro && plan === 'free';
          return (
            <Press key={t.id} accessibilityLabel={t.name} accessibilityState={{ selected: on }} onPress={() => onPick(t)} style={{ width: '48.4%', gap: 6 }}>
              <View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 3, borderColor: on ? c.primary : 'transparent' }}>
                <LoopVideo source={t.video} poster={t.poster} style={{ width: '100%', aspectRatio: 9 / 14 }} />
                {on ? <Tick /> : null}
                {t.pro ? (
                  <View style={{ position: 'absolute', top: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <ProBadge />
                    {locked ? (
                      <View style={{ backgroundColor: c.scrim, borderRadius: 10, padding: 4 }}>
                        <Lock size={11} color={c.onMedia} />
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
              <View style={{ paddingHorizontal: 2 }}>
                {/* Name only: the looping video already shows the motion, so the description is gone. */}
                <T v="label" numberOfLines={1}>
                  {t.name}
                </T>
              </View>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

// Horizontal strip of small looping motion previews (Custom mode).
export function MotionStrip({ value, onChange }: { value: string | null; onChange: (id: string) => void }) {
  const { c } = useStore();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad }} contentContainerStyle={{ paddingHorizontal: pad, gap: 10 }}>
      {motionChips.map((m) => {
        const on = value === m.id;
        return (
          <Press
            key={m.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={m.id === 'auto' ? `${m.name}, recommended` : m.name}
            onPress={() => onChange(m.id)}
            style={{ width: 116, gap: 6 }}>
            {/* Border is always there (clear when not picked), so picking a tile doesn't shift its label. */}
            <View style={{ borderRadius: 14, overflow: 'hidden', borderWidth: 3, borderColor: on ? c.primary : 'transparent' }}>
              <LoopVideo source={m.video} style={{ width: '100%', height: 124 }} />
              {on ? <Tick /> : null}
              {m.id === 'auto' ? (
                <LinearGradient colors={proGradient} {...proGradientDir} style={{ position: 'absolute', left: 6, top: 6, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3 }}>
                  <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.proInk }}>Recommended</Text>
                </LinearGradient>
              ) : null}
            </View>
            <View>
              <T v="label" numberOfLines={1} style={{ fontSize: 14 }}>
                {m.name}
              </T>
            </View>
          </Press>
        );
      })}
    </ScrollView>
  );
}
