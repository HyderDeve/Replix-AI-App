import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ImagePlus, Play, X } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { img, templateGroups } from '@/constants/data';
import { CreditsNotice, EmptyState, ErrorState, SkelStrip } from '@/components/states';
import { LOW_CREDITS, useStore } from '@/hooks/useStore';
import { font, light, pad, proGradient, proGradientDir } from '@/constants/theme';
import { openTool, ToolKey } from '@/lib/tools';
import { CreditPill, Logo, Press, ProBadge, Row, SectionTitle, Segmented, T } from '@/components/ui';

const tools: { key: ToolKey; title: string; sub: string; back: any; front: any }[] = [
  { key: 'photoshoot', title: 'Photoshoot', sub: 'Studio photos', back: img.toolPhotoBack, front: img.toolPhotoFront },
  { key: 'ad', title: 'Ad from a photo', sub: 'Ready to post', back: img.toolAdBack, front: img.toolAdFront },
  { key: 'video', title: 'Product video', sub: '5–10 sec motion', back: img.toolVideoBack, front: img.toolVideoFront },
  { key: 'ugc', title: 'UGC creator ad', sub: 'A creator presents it', back: img.toolUgcBack, front: img.toolUgcFront },
];

// 16 · Home (and 66 · Home on the free plan: Pro tags + upgrade banner)
export default function Home() {
  const { c, plan, credits, library: realLibrary, devView, setDevView, templates } = useStore();
  const library = devView === 'empty' ? [] : realLibrary;
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<'Photo' | 'Ads'>('Ads');
  const [banner, setBanner] = useState(true);
  const free = plan === 'free';
  const groups = templateGroups[kind];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 200, gap: 22 }} showsVerticalScrollIndicator={false}>
        <Row style={{ paddingHorizontal: pad, justifyContent: 'space-between' }}>
          <Logo />
          <Row gap={12}>
            <CreditPill showPro />
            <Press accessibilityLabel="Account" onPress={() => router.push('/account')}>
              <Image source={img.avatar} style={{ width: 44, height: 44, borderRadius: 22 }} />
            </Press>
          </Row>
        </Row>

        {free && banner && credits >= LOW_CREDITS ? (
          <Press onPress={() => router.push('/paywall')} style={{ marginHorizontal: pad }}>
          <LinearGradient colors={proGradient} {...proGradientDir} style={{ borderRadius: 14, paddingLeft: 14, paddingRight: 8, height: 48, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Text numberOfLines={1} style={{ flex: 1, color: c.proInk, fontFamily: font.bodyMed, fontSize: 15 }}>
              Free plan · Get Pro for videos, no logo
            </Text>
            <View style={{ backgroundColor: c.proInk, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5 }}>
              <Text style={{ fontFamily: font.bodySemi, fontSize: 14, color: light.card }}>Get Pro</Text>
            </View>
            <Press accessibilityLabel="Close banner" hitSlop={10} onPress={() => setBanner(false)} style={{ padding: 4 }}>
              <X size={16} color={c.proInk} />
            </Press>
          </LinearGradient>
          </Press>
        ) : null}

        <CreditsNotice style={{ marginHorizontal: pad }} />

        <View style={{ paddingHorizontal: pad, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {tools.map((t) => (
            <Press key={t.key} onPress={() => openTool(t.key, plan)} style={{ width: '48.5%', height: 190, backgroundColor: c.card, borderRadius: 14, padding: 14, overflow: 'hidden' }}>
              <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <T v="h3" numberOfLines={1} style={{ fontSize: 17, flex: 1 }}>
                  {t.title}
                </T>
                {free && (t.key === 'video' || t.key === 'ugc') ? <ProBadge small /> : null}
              </Row>
              <T v="small" muted numberOfLines={1} style={{ marginTop: 4 }}>
                {t.sub}
              </T>
              <Image source={t.back} style={{ position: 'absolute', right: 52, bottom: -6, width: 62, height: 82, borderRadius: 6, transform: [{ rotate: '-10deg' }] }} contentFit="cover" />
              <Image source={t.front} style={{ position: 'absolute', right: 14, bottom: 14, width: 80, height: 102, borderRadius: 6 }} contentFit="cover" />
            </Press>
          ))}
          <Press onPress={() => router.push('/(tabs)/tools')} style={{ width: '100%', height: 50, borderRadius: 25, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
            <T v="label">See all tools</T>
          </Press>
        </View>

        <View style={{ gap: 14 }}>
          <View style={{ paddingHorizontal: pad }}>
            <SectionTitle onPress={() => router.push('/(tabs)/library')}>Recent work</SectionTitle>
          </View>
          {devView === 'loading' ? (
            <SkelStrip />
          ) : devView === 'error' ? (
            <View style={{ marginHorizontal: pad, backgroundColor: c.card, borderRadius: 16 }}>
              <ErrorState kind="offline" compact help={false} onRetry={() => setDevView('filled')} />
            </View>
          ) : library.length === 0 ? (
            <View style={{ marginHorizontal: pad, backgroundColor: c.card, borderRadius: 16 }}>
              <EmptyState compact icon={ImagePlus} title="Your work shows up here" text="Make your first photo, ad or video from one product photo." action="Start from a photo" onPress={() => router.push('/start')} />
            </View>
          ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: pad, gap: 10 }}>
            {library.slice(0, 6).map((it) => (
              <Press key={it.id} onPress={() => router.push(`/library/${it.id}`)} style={{ width: 140, height: 168, borderRadius: 12, overflow: 'hidden', backgroundColor: c.cardAlt }}>
                <Image source={it.image} style={{ flex: 1, opacity: it.making ? 0.5 : 1 }} contentFit="cover" />
                {it.kind === 'video' && !it.making ? (
                  <View style={{ position: 'absolute', top: 68, left: 54, width: 32, height: 32, borderRadius: 16, backgroundColor: c.mediaChip, alignItems: 'center', justifyContent: 'center' }}>
                    <Play size={14} color={c.onMediaChip} fill={c.onMediaChip} />
                  </View>
                ) : null}
                {it.making ? (
                  <View style={{ position: 'absolute', left: 10, bottom: 10, backgroundColor: c.card, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 }}>
                    <T v="tiny">Making… {it.making}%</T>
                  </View>
                ) : null}
              </Press>
            ))}
          </ScrollView>
          )}
        </View>

        <View style={{ gap: 14 }}>
          <View style={{ paddingHorizontal: pad }}>
            <SectionTitle right={<Segmented options={[{ key: 'Photo', label: 'Photos' }, { key: 'Ads', label: 'Ads' }]} value={kind} onChange={setKind} />}>Templates</SectionTitle>
          </View>
          {devView === 'loading' ? <SkelStrip n={3} h={kind === 'Ads' ? 140 : 175} /> : null}
          {devView === 'loading' ? null : groups.map((g) => (
            <View key={g} style={{ gap: 12 }}>
              <Press onPress={() => router.push(`/template/${templates.find((t) => t.group === g && t.kind === kind)!.id}`)} style={{ paddingHorizontal: pad }}>
                <T v="h3" style={{ fontSize: 22 }}>
                  {g} ›
                </T>
              </Press>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: pad, gap: 10 }}>
                {templates
                  .filter((t) => t.group === g && t.kind === kind)
                  .map((t) => (
                    <Press key={t.id} onPress={() => router.push(`/template/${t.id}`)} style={{ width: 140, gap: 6 }}>
                      <View style={{ width: 140, height: kind === 'Ads' ? 140 : 175, borderRadius: 12, overflow: 'hidden', backgroundColor: c.cardAlt }}>
                        <Image source={t.image} style={{ flex: 1 }} contentFit="cover" />
                        {t.pro && free ? (
                          <View style={{ position: 'absolute', top: 8, right: 8 }}>
                            <ProBadge small />
                          </View>
                        ) : null}
                      </View>
                      <T v="small" numberOfLines={1}>
                        {t.name}
                      </T>
                    </Press>
                  ))}
              </ScrollView>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
