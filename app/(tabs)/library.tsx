import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Camera, Check, Clapperboard, Download, ImageOff, Megaphone, Play, Plus, Search, Share2, Store, Trash2, UserPlus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, ScrollView, Text, TextInput, View } from 'react-native';

import { people } from '@/constants/data';
import { deleteItems, useSave } from '@/components/result';
import { EmptyState, ErrorState, SkelGrid, SkelList } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { easedFade, font, pad, space } from '@/constants/theme';
import { AppBar, Card, FilterChip, Grid, Press, Row, Screen, T, say } from '@/components/ui';

const filters = ['All', 'Photos', 'Ads', 'Videos', 'Products', 'Characters'] as const;
type F = (typeof filters)[number];

const emptyCopy: Record<string, { title: string; text: string; action: string; to: string }> = {
  All: { title: 'Nothing here yet', text: 'Everything you make shows up here. Start with one product photo.', action: 'Start from a photo', to: '/start' },
  Photos: { title: 'No photos yet', text: 'Turn one product photo into studio shots in any scene.', action: 'Make a photoshoot', to: '/create/photoshoot' },
  Ads: { title: 'No ads yet', text: 'Make a ready-to-post ad with your words and logo.', action: 'Make an ad', to: '/create/ad' },
  Videos: { title: 'No videos yet', text: 'Make a short product video for Reels and TikTok.', action: 'Make a video', to: '/create/video' },
};

// 20 · Library, 50 · select, 51 · empty, 33/37 · Products, 52 · Characters
export default function Library() {
  const { c, library: realLibrary, products: realProducts, removeFromLibrary, devView, setDevView, isLive } = useStore();
  const save = useSave();
  const products = devView === 'empty' ? [] : realProducts;
  const chars = devView === 'empty' ? [] : people;
  const [f, setF] = useState<F>('All');
  const [q, setQ] = useState('');
  const [selecting, setSelecting] = useState(false);
  const [sel, setSel] = useState<string[]>([]);

  const items = useMemo(() => {
    const k = f === 'Photos' ? 'photo' : f === 'Ads' ? 'ad' : f === 'Videos' ? 'video' : null;
    const library = devView === 'empty' ? [] : realLibrary;
    return library.filter((i) => (!k || i.kind === k) && i.title.toLowerCase().includes(q.toLowerCase()));
  }, [realLibrary, devView, f, q]);

  const header = selecting ? (
    <Row style={{ paddingHorizontal: pad, height: 52, justifyContent: 'space-between' }}>
      <Press
        onPress={() => {
          setSelecting(false);
          setSel([]);
        }}>
        <T v="bodyMed">Cancel</T>
      </Press>
      <T v="h3">{sel.length} selected</T>
      <Press onPress={() => setSel(items.map((i) => i.id))}>
        <T v="bodyMed" color={c.link}>
          Select all
        </T>
      </Press>
    </Row>
  ) : (
    <AppBar title="Library" back={false} />
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen header={header} bottomSpace={150} noPad>
        <View style={{ paddingHorizontal: pad }}>
          <Row gap={8} style={{ backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 48 }}>
            <Search size={18} color={c.textMuted} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search your library" placeholderTextColor={c.textMuted} style={{ flex: 1, fontFamily: font.body, fontSize: 16, color: c.text }} />
          </Row>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: pad, gap: 8 }}>
          {filters.map((x) => (
            <FilterChip
              key={x}
              label={x}
              selected={f === x}
              onPress={() => {
                setF(x);
                setSelecting(false);
                setSel([]);
              }}
            />
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: pad, gap: 14 }}>
          {devView === 'loading' ? (
            f === 'Products' ? (
              <SkelList n={5} pic={60} />
            ) : (
              <SkelGrid cols={f === 'Characters' ? 2 : 3} n={f === 'Characters' ? 4 : 9} h={f === 'Characters' ? 180 : 170} gap={6} />
            )
          ) : devView === 'error' ? (
            <ErrorState kind="offline" onRetry={() => setDevView('filled')} help={false} />
          ) : f === 'Products' ? (
            products.length === 0 ? (
              <EmptyState icon={Store} title="No products yet" text="Add a product once and reuse it in every photo, ad and video." action="Add a product" onPress={() => router.push('/product/new')} />
            ) : (
              <>
                <Card onPress={() => router.push('/shopify')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.cardAlt }}>
                  <Store size={24} color={c.text} />
                  <View style={{ flex: 1 }}>
                    <T v="label">Sell on Shopify?</T>
                    <T v="small" soft>
                      Import all your products in one tap
                    </T>
                  </View>
                  <T v="bodyMed" color={c.link}>
                    Import ›
                  </T>
                </Card>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                  <NewCard label="New product" onPress={() => router.push('/product/new')} icon={<Plus size={26} color={c.text} />} />
                  {products.map((p) => (
                    <MediaCard
                      key={p.id}
                      image={p.uri ? { uri: p.uri } : p.image}
                      title={p.name}
                      sub={`${p.photos} photo${p.photos === 1 ? '' : 's'} · ${p.used ? `in ${p.used} items` : 'not used yet'}`}
                      onPress={() => router.push(`/product/${p.id}`)}
                    />
                  ))}
                </View>
              </>
            )
          ) : f === 'Characters' && chars.length === 0 ? (
            <EmptyState icon={UserPlus} title="No characters yet" text="Save a person once and use the same face in every ad." action="Create a character" onPress={() => router.push('/library/character')} />
          ) : f === 'Characters' ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              <NewCard label="New character" onPress={() => router.push('/library/character')} icon={<UserPlus size={26} color={c.text} />} />
              {chars.map((p) => (
                <MediaCard key={p.id} image={p.image} title={p.name} sub={p.uses ? `In ${p.uses} ad${p.uses === 1 ? '' : 's'}` : 'Not used yet'} onPress={() => router.push('/person-picker')} />
              ))}
            </View>
          ) : items.length === 0 ? (
            <EmptyState icon={f === 'Videos' ? Clapperboard : f === 'Photos' ? Camera : f === 'Ads' ? Megaphone : ImageOff} {...emptyCopy[f]} onPress={() => router.push(emptyCopy[f].to as never)} />
          ) : (
            <Grid cols={3} gap={6}>
              {items.map((it) => {
                const on = sel.includes(it.id);
                return (
                  <Press
                    key={it.id}
                    accessibilityLabel={it.title}
                    accessibilityHint={selecting ? undefined : 'Press and hold to select'}
                    delayLongPress={350}
                    onLongPress={() => {
                      if (selecting) return;
                      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelecting(true);
                      setSel([it.id]);
                    }}
                    onPress={() => (selecting ? setSel(on ? sel.filter((x) => x !== it.id) : [...sel, it.id]) : router.push(`/library/${it.id}`))}
                    style={{ flex: 1, height: 170, borderRadius: 10, overflow: 'hidden', backgroundColor: c.cardAlt }}>
                    <Image source={it.image} style={{ flex: 1, opacity: it.making ? 0.45 : 1 }} contentFit="cover" />
                    {it.kind === 'video' && !it.making ? (
                      <View style={{ position: 'absolute', right: 6, bottom: 6, backgroundColor: c.scrim, borderRadius: 10, padding: 5 }}>
                        <Play size={12} color={c.onMedia} fill={c.onMedia} />
                      </View>
                    ) : null}
                    {it.making ? (
                      <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
                        <T v="bodyMed">Making…</T>
                        <T v="small" soft>
                          {it.making}%
                        </T>
                      </View>
                    ) : null}
                    {selecting ? (
                      <View
                        style={{
                          position: 'absolute',
                          top: 6,
                          right: 6,
                          width: 24,
                          height: 24,
                          borderRadius: 12,
                          borderWidth: 2,
                          borderColor: c.onMedia,
                          backgroundColor: on ? c.primary : c.scrimSoft,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                        {on ? <Check size={14} color={c.onPrimary} strokeWidth={3} /> : null}
                      </View>
                    ) : null}
                  </Press>
                );
              })}
            </Grid>
          )}
        </View>
      </Screen>
      {selecting ? (
        <View
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 110,
            backgroundColor: c.card,
            borderRadius: 20,
            padding: 10,
            flexDirection: 'row',
            justifyContent: 'space-around',
            shadowColor: c.shadow,
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 8,
          }}>
          <Action icon={<Download size={20} color={c.text} />} label="Save" disabled={!sel.length} onPress={() => save(`Saved ${sel.length} to Photos`, realLibrary.filter((x) => sel.includes(x.id)).flatMap((x) => x.files ?? []))} />
          <Action icon={<Share2 size={20} color={c.text} />} label="Share" disabled={!sel.length} onPress={() => say('Share sheet opens here')} />
          <Action
            icon={<Trash2 size={20} color={c.danger} />}
            label="Delete"
            disabled={!sel.length}
            onPress={() =>
              say(`Delete ${sel.length} item${sel.length === 1 ? '' : 's'}?`, 'They are removed from your library.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    deleteItems(sel, isLive('jobs'), removeFromLibrary);
                    setSel([]);
                    setSelecting(false);
                  },
                },
              ])
            }
          />
        </View>
      ) : null}
    </View>
  );
}

function Action({ icon, label, onPress, disabled }: { icon: React.ReactNode; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Press disabled={disabled} onPress={onPress} style={{ alignItems: 'center', gap: 4, padding: 8, opacity: disabled ? 0.4 : 1 }}>
      {icon}
      <T v="tiny">{label}</T>
    </Press>
  );
}

// Characters and Products: one card style. Full photo, name and a short line on a soft fade at the bottom.
function MediaCard({ image, title, sub, onPress }: { image: any; title: string; sub: string; onPress: () => void }) {
  const { c } = useStore();
  const fade = easedFade(c.mediaBg);
  return (
    <Press accessibilityLabel={`${title}, ${sub}`} onPress={onPress} style={{ width: '48.6%', height: 210, borderRadius: 14, overflow: 'hidden', backgroundColor: c.cardAlt }}>
      <Image source={image} style={{ flex: 1 }} contentFit="cover" />
      <LinearGradient
        pointerEvents="none"
        colors={fade.colors as [string, string, ...string[]]}
        locations={fade.locations as [number, number, ...number[]]}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, opacity: 0.7 }}
      />
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 10 }}>
        <Text numberOfLines={1} style={{ fontFamily: font.headBold, fontSize: 16, color: c.onMedia }}>
          {title}
        </Text>
        <Text numberOfLines={1} style={{ fontFamily: font.tight, fontSize: 13, color: c.onMediaSoft }}>
          {sub}
        </Text>
      </View>
    </Press>
  );
}

function NewCard({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  const { c } = useStore();
  return (
    <Press
      accessibilityLabel={label}
      onPress={onPress}
      style={{ width: '48.6%', height: 210, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      <T v="label">{label}</T>
    </Press>
  );
}
