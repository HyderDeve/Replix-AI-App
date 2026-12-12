import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { Share } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Grid, Press, ProBadge, Row, Screen, T } from '@/components/ui';

// 23 · Template detail → Photoshoot or Ad with this template picked. Pro template on free plan → paywall.
export default function TemplateDetail() {
  const { c, plan, templates } = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = templates.find((x) => x.id === id) ?? templates[0];
  const others = templates.filter((x) => x.group === t.group && x.id !== t.id);
  const isAd = t.kind === 'Ads';
  const locked = t.pro && plan === 'free';
  return (
    <Screen
      header={
        <AppBar
          credits={false}
          right={
            <Press accessibilityLabel="Share" hitSlop={10} onPress={() => Share.share({ message: `${t.name} template on Replix AI` })}>
              <Share2 size={22} color={c.text} />
            </Press>
          }
        />
      }
      footer={
        <>
          <Btn label={locked ? 'Unlock with Pro' : 'Use this template'} onPress={() => (locked ? router.push('/paywall') : router.replace(`/create/${isAd ? 'ad' : 'photoshoot'}?template=${t.id}`))} />
          <T v="small" muted center>
            Next, you pick your product
          </T>
        </>
      }>
      <Image source={t.image} style={t.kind === 'Ads' ? { width: '100%', aspectRatio: 1, borderRadius: 18 } : { height: 420, borderRadius: 18 }} contentFit="cover" />
      <Row gap={10}>
        <T v="h1">{t.name}</T>
        {t.pro ? <ProBadge /> : null}
      </Row>
      <T soft>
        {isAd ? 'Ad template · 2 credits per ad' : 'Photoshoot template · 2 credits per photo'} · {t.group}
      </T>
      <T v="h3">More like this</T>
      <Grid cols={3}>
        {others.map((o) => (
          <Press key={o.id} onPress={() => router.replace(`/template/${o.id}`)} style={[{ flex: 1, borderRadius: 12, overflow: 'hidden' }, o.kind === 'Ads' ? { aspectRatio: 1 } : { height: 150 }]}>
            <Image source={o.image} style={{ flex: 1 }} contentFit="cover" />
          </Press>
        ))}
      </Grid>
    </Screen>
  );
}
