import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, ChevronRight, Eraser } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { poses, props, scenes } from '@/constants/catalog';
import { cost, Template, templates } from '@/constants/data';
import { useGenerate } from '@/hooks/useGenerate';
import { aspectOf, piece } from '@/lib/jobreq';
import { ImageStrip, TemplateBrowser } from '@/components/pickers';
import { font, pad, space } from '@/constants/theme';
import { CreditsNotice } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Card, Chip, Label, NumberPick, Press, ProBadge, ProductRow, Row, Screen, Segmented, Switcher, T } from '@/components/ui';

const sizes = ['Square', 'Portrait', 'Story', 'Wide'];

// 24 · Photoshoot (one screen) and 24b · Piece by piece. 74 · Batch uses the same screen (?batch=3).
// Templates: the chosen one shows big; "All templates" opens the full browser. A few quick picks below.
// Piece by piece: real photos for scene, prop and pose (from the web catalog).
export default function Photoshoot() {
  const { c, isLive } = useStore();
  // Live: the server's price (2 credits a photo). No background-removal add-on there.
  const lv = isLive('jobs');
  const { template, batch } = useLocalSearchParams<{ template?: string; batch?: string }>();
  const generate = useGenerate();
  const photoTemplates = templates.filter((t) => t.kind === 'Photo');
  const [mode, setMode] = useState<'tpl' | 'piece'>('tpl');
  const [tplId, setTplId] = useState<string | null>(template ?? null);
  const [browse, setBrowse] = useState(false);
  const [scene, setScene] = useState<string | null>(null);
  const [prop, setProp] = useState<string | null>(null);
  const [pose, setPose] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [count, setCount] = useState(1);
  const [removeBg, setRemoveBg] = useState(false);
  const products = batch ? Number(batch) : 1;
  const total = (cost.photo + (removeBg && !lv ? cost.removeBg : 0)) * count * products;
  const photos = count * products;
  const tpl = templates.find((t) => t.id === tplId);
  const picked = mode === 'tpl' ? !!tpl : !!scene;
  const ready = picked && !!size;
  const quick = [...(tpl ? [tpl] : []), ...photoTemplates.filter((t) => t.id !== tplId)].slice(0, 8);

  return (
    <Screen
      header={<AppBar title={batch ? 'Batch photoshoot' : 'Photoshoot'} />}
      footer={
        <Btn
          label={ready ? `Make ${photos} photo${photos === 1 ? '' : 's'} · ${total} credits` : !picked ? (mode === 'tpl' ? 'Pick a template' : 'Pick a scene') : 'Pick a size'}
          disabled={!ready}
          onPress={() =>
            generate({
              tool: batch ? 'batch' : 'photoshoot',
              label: 'Photoshoot',
              credits: total,
              count: photos,
              detail: mode === 'tpl' ? tpl?.name : [scene, prop, pose].filter(Boolean).join(', '),
              request: {
                studio: 'photo',
                kind: 'photo',
                aspect: aspectOf(size),
                count,
                inputs:
                  mode === 'tpl'
                    ? { studio: 'photo', mode: 'templates', templateId: `pt_${tplId}` }
                    : {
                        studio: 'photo',
                        mode: 'piece',
                        scene: piece('scene', scenes.find((x) => x.id === scene)!),
                        props: prop ? [piece('prop', props.find((x) => x.id === prop)!)] : [],
                        character: null,
                        pose: pose ? piece('style', poses.find((x) => x.id === pose)!) : null,
                      },
              },
            })
          }
        />
      }>
      {batch ? (
        <Press onPress={() => router.back()} style={{ backgroundColor: c.card, borderRadius: 16, padding: 16 }}>
          <T v="h3">{batch} products</T>
          <T v="small" muted>
            Body wash, Running shoes, Headphones · Change
          </T>
        </Press>
      ) : (
        <ProductRow />
      )}
      <CreditsNotice />

      {/* Remove background: a full-size option, not a small line at the bottom. Sample mode only. */}
      {lv ? null : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Eraser size={22} color={c.text} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="label">Remove background first</T>
          <T v="small" muted>
            Cleaner results · +{cost.removeBg} credit per photo
          </T>
        </View>
        <Switcher value={removeBg} onChange={setRemoveBg} />
        </Card>
      )}

      <Segmented
        options={[
          { key: 'tpl', label: 'Templates' },
          { key: 'piece', label: 'Piece by piece' },
        ]}
        value={mode}
        onChange={setMode}
      />

      {mode === 'tpl' ? (
        <View style={{ gap: space.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Label>Pick a look</Label>
            <Press accessibilityLabel={`See all ${photoTemplates.length} templates`} hitSlop={10} onPress={() => setBrowse(true)}>
              <Row gap={2}>
                <T v="bodyMed" color={c.link}>
                  See all
                </T>
                <ChevronRight size={16} color={c.link} />
              </Row>
            </Press>
          </Row>
          {/* One row you swipe, ending in a "View all" card. See all opens every template with filters. */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad }} contentContainerStyle={{ paddingHorizontal: pad, gap: space.sm }}>
            {quick.map((t) => (
              <TplTile key={t.id} t={t} on={tplId === t.id} w={128} h={164} onPress={() => setTplId(t.id)} />
            ))}
            <MoreTile w={128} h={164} n={photoTemplates.length - quick.length} images={photoTemplates.slice(8, 11).map((t) => t.image)} onPress={() => setBrowse(true)} />
          </ScrollView>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <Label>Scene</Label>
          <ImageStrip items={scenes} value={scene} onChange={setScene} />
          <Label>Prop (optional)</Label>
          <ImageStrip items={props} value={prop} onChange={setProp} optional />
          <Label>Pose or hands (optional)</Label>
          <ImageStrip items={poses} value={pose} onChange={setPose} optional />
        </View>
      )}

      <Label>Size</Label>
      <Row wrap gap={8}>
        {sizes.map((s) => (
          <Chip key={s} label={s} selected={size === s} onPress={() => setSize(s)} />
        ))}
      </Row>
      <Label>
        {batch ? 'Photos per product' : 'How many photos'} · {cost.photo} credits each
      </Label>
      <NumberPick value={count} onChange={setCount} />

      <TemplateBrowser kind="Photo" visible={browse} value={tplId} onPick={setTplId} onClose={() => setBrowse(false)} />
    </Screen>
  );
}

// A template photo. No caption: the photo shows the look; the name is read out by screen readers.
function TplTile({ t, on, w, h, onPress }: { t: Template; on: boolean; w: number | `${number}%`; h: number; onPress: () => void }) {
  const { c, plan } = useStore();
  return (
    <Press accessibilityLabel={t.name} accessibilityState={{ selected: on }} onPress={onPress} style={{ width: w }}>
      <Image source={t.image} style={{ width: '100%', height: h, borderRadius: 12, borderWidth: on ? 2.5 : 0, borderColor: c.primaryDark }} contentFit="cover" />
      {on ? (
        <View style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: c.primaryDark, alignItems: 'center', justifyContent: 'center' }}>
          <Check size={12} color={c.onPrimary} strokeWidth={3} />
        </View>
      ) : t.pro && plan === 'free' ? (
        <View style={{ position: 'absolute', top: 6, right: 6 }}>
          <ProBadge small />
        </View>
      ) : null}
    </Press>
  );
}

// Last card: a small stack of more looks and "View all".
function MoreTile({ w, h, n, images, onPress }: { w: number | `${number}%`; h: number; n: number; images: number[]; onPress: () => void }) {
  const { c } = useStore();
  return (
    <Press accessibilityLabel="View all templates" onPress={onPress} style={{ width: w, height: h, borderRadius: 12, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
      <View style={{ width: 64, height: 44 }}>
        {images.map((im, i) => (
          <Image
            key={i}
            source={im}
            style={{ position: 'absolute', left: i * 14, top: i === 1 ? 0 : 4, width: 34, height: 40, borderRadius: 6, borderWidth: 1.5, borderColor: c.card, transform: [{ rotate: `${(i - 1) * 8}deg` }] }}
            contentFit="cover"
          />
        ))}
      </View>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: font.headBold, fontSize: 14, color: c.text }}>View all</Text>
        {n > 0 ? <T v="tiny">+{n} looks</T> : null}
      </View>
    </Press>
  );
}
