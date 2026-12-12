import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, Download, Ellipsis, Pencil, Play, Share2, Sparkles } from 'lucide-react-native';
import { View } from 'react-native';

import { ReportLink } from '@/components/ReportLink';
import { deleteItems, share, useSave } from '@/components/result';
import { ResultStates } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { AppBar, Card, Press, Row, Screen, T, say } from '@/components/ui';

function Action({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  const { c } = useStore();
  return (
  <Press onPress={onPress} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
    <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
    <T v="tiny">{label}</T>
  </Press>
  );
}

// 49 · Library item
export default function Item() {
  const { devView: stateView, c, library, removeFromLibrary, isLive } = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const save = useSave();
  const it = library.find((x) => x.id === id);
  if (!it) return null;
  const more = () =>
    say(it.title, undefined, [
      { text: 'Rename', onPress: () => {} },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteItems([it.id], isLive('jobs'), removeFromLibrary); router.back(); } },
      { text: 'Cancel', style: 'cancel' },
    ]);
  const edit = it.kind === 'ad' ? '/result/edit-ad' : it.kind === 'photo' ? '/result/edit-photo' : null;
  const again = it.kind === 'ad' ? '/create/ad' : it.kind === 'photo' ? '/create/photoshoot' : '/create/video';
  if (stateView === 'loading' || stateView === 'error') return <ResultStates title='Your work' what='work' />;
  return (
    <Screen
      header={
        <AppBar
          credits={false}
          right={
            <Press accessibilityLabel="More" hitSlop={10} onPress={more}>
              <Ellipsis size={24} color={c.text} />
            </Press>
          }
        />
      }>
      <View style={{ height: 420, borderRadius: 18, overflow: 'hidden', backgroundColor: c.cardAlt }}>
        <Image source={it.image} style={{ flex: 1, opacity: it.making ? 0.5 : 1 }} contentFit="cover" />
        {it.kind === 'video' && !it.making ? (
          <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.mediaChip, alignItems: 'center', justifyContent: 'center' }}>
              <Play size={28} color={c.onMediaChip} fill={c.onMediaChip} />
            </View>
          </View>
        ) : null}
        {it.making ? (
          <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <T v="h3">Still making… {it.making}%</T>
            <T soft>We'll notify you when it's ready.</T>
          </View>
        ) : null}
      </View>
      <View style={{ gap: 4 }}>
        <T v="h2">{it.title}</T>
        <T v="small" muted>
          {it.date}
        </T>
      </View>
      {!it.making ? (
        <Row style={{ justifyContent: 'space-around' }}>
          <Action icon={<Download size={22} color={c.text} />} label="Save" onPress={() => save(undefined, it.files)} />
          <Action icon={<Share2 size={22} color={c.text} />} label="Share" onPress={() => share()} />
          {edit ? <Action icon={<Pencil size={22} color={c.text} />} label="Edit" onPress={() => router.push(edit as never)} /> : null}
          <Action icon={<Sparkles size={22} color={c.text} />} label="More like this" onPress={() => router.push(again as never)} />
        </Row>
      ) : null}
      {!it.making ? <ReportLink itemId={String(it.id)} kind={it.kind === 'video' ? 'video' : it.kind === 'ad' ? 'ad' : 'photo'} /> : null}
      <Card onPress={() => router.push('/(tabs)/library')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <T soft style={{ flex: 1 }}>
          Made from <T v="bodyMed">{it.product}</T>
        </T>
        <ChevronRight size={20} color={c.textSoft} />
      </Card>
    </Screen>
  );
}
