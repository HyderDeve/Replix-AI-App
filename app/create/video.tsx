import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { scenes } from '@/constants/catalog';
import { cost } from '@/constants/data';
import { useGenerate } from '@/hooks/useGenerate';
import { aspectOf, builtIn, seconds } from '@/lib/jobreq';
import { AiField, ImageStrip } from '@/components/pickers';
import { CreditsNotice } from '@/components/states';
import { GenSheet } from '@/components/gensheet';
import { useStore } from '@/hooks/useStore';
import { space } from '@/constants/theme';
import { AppBar, Btn, Card, Chip, Label, ProductRow, Row, Screen, Segmented, T } from '@/components/ui';
import { LoopVideo, motionChips, MotionStrip, shortFilters, shortTemplates, VideoTemplate, VideoTemplateGrid } from '@/components/video';

// 43 · Product video (web: Video studio → Product Shorts).
// Two ways, same as the web: pick a ready template (scene, light and motion already set),
// or "Your own": pick a scene + a motion. Every option is a real looping video so people see what they get.
export default function Video() {
  const { plan, hasProduct } = useStore();
  const generate = useGenerate();
  const [mode, setMode] = useState<'templates' | 'custom'>('templates');
  const [tpl, setTpl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [scene, setScene] = useState<string | null>(null);
  const [motion, setMotion] = useState<string | null>(null);
  const [ref, setRef] = useState<string | null>(null);
  const [len, setLen] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const total = len ? cost.video[len] : 0;
  const sizeName = size ? { '9:16': 'Story', '1:1': 'Square', '4:5': 'Portrait' }[size] : null;
  const pickedTpl = shortTemplates.find((t) => t.id === tpl);
  const pickedMotion = motionChips.find((m) => m.id === motion);

  const pick = (t: VideoTemplate) => {
    if (t.pro && plan === 'free') return router.push('/paywall');
    setTpl(t.id);
    setOpen(true);
  };

  const ready = hasProduct && (mode === 'templates' ? !!tpl : !!scene && !!motion) && !!len && !!size;
  const label = !hasProduct
    ? 'Add your product'
    : mode === 'templates' && !tpl
      ? 'Pick a template'
      : mode === 'custom' && !scene
        ? 'Pick a scene'
        : mode === 'custom' && !motion
          ? 'Pick a motion'
          : !len
            ? 'Pick a length'
            : !size
              ? 'Pick a size'
              : `Make my video · ${total} credits`;
  const detail = mode === 'templates' ? (shortTemplates.find((t) => t.id === tpl)?.name ?? '') : (motionChips.find((m) => m.id === motion)?.name ?? '');

  const make = () => {
    setOpen(false);
    generate({
      tool: 'video',
      label: 'Product video',
      credits: total,
      detail: `${detail} · ${len}`,
      prompt: note,
      request: {
        studio: 'shorts',
        kind: 'video',
        aspect: aspectOf(size, '9:16'),
        count: 1,
        seconds: seconds(len),
        ...(note.trim() ? { note: note.trim().slice(0, 1000) } : {}),
        inputs:
          mode === 'templates'
            ? { studio: 'shorts', mode: 'templates', templateId: `short_${tpl}` }
            : {
                studio: 'shorts',
                mode: 'custom',
                scene: scene ? builtIn('scene', scenes.find((x) => x.id === scene)!) : null,
                motionReference: null,
                animation: pickedMotion?.name ?? 'Auto',
              },
      },
      preview: (shortTemplates.find((t) => t.id === tpl) ?? shortTemplates[0]).video,
    });
  };
  const options = (
    <>
      <View style={{ gap: space.sm }}>
        <Label>Length</Label>
        <Row wrap gap={8}>
          {Object.keys(cost.video).map((l) => (
            <Chip key={l} label={l} selected={len === l} onPress={() => setLen(l)} />
          ))}
        </Row>
      </View>
      <View style={{ gap: space.sm }}>
        <Label>Size</Label>
        <Row wrap gap={8}>
          {[
            ['9:16', 'Story'],
            ['1:1', 'Square'],
            ['4:5', 'Portrait'],
          ].map(([k, l]) => (
            <Chip key={k} label={l} selected={size === k} onPress={() => setSize(k)} />
          ))}
        </Row>
      </View>
      <View style={{ gap: space.sm }}>
        <Label>Anything to add? (optional)</Label>
        <AiField
          field="motion"
          value={note}
          onChange={setNote}
          minHeight={56}
          placeholder="e.g. Keep the label facing the camera"
          ai="Suggest with AI"
          samples={['Keep the label facing the camera the whole time.', 'End on a close-up of the cap.', 'Slow and calm, premium feel.']}
        />
      </View>
    </>
  );

  // Templates: just the grid. Tap one and a sheet asks for the product, length and size.
  if (mode === 'templates')
    return (
      <Screen header={<AppBar title="Product video" />}>
        <Segmented
          options={[
            { key: 'templates', label: 'Templates' },
            { key: 'custom', label: 'Your own' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <VideoTemplateGrid items={shortTemplates} filters={shortFilters} value={tpl} onPick={pick} />
        <GenSheet tpl={open ? (pickedTpl ?? null) : null} onClose={() => setOpen(false)} cta={label} disabled={!ready} onGenerate={make}>
          {options}
        </GenSheet>
      </Screen>
    );

  return (
    <Screen header={<AppBar title="Product video" />} footer={<Btn label={label} disabled={!!hasProduct && !ready} onPress={make} />}>
      <ProductRow />
      <CreditsNotice />
      <Segmented
        options={[
          { key: 'templates', label: 'Templates' },
          { key: 'custom', label: 'Your own' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <>
        <Label>Scene</Label>
        <T v="small" soft style={{ marginTop: -4 }}>
          The place your product sits in.
        </T>
        <ImageStrip items={scenes} value={scene} onChange={setScene} upload="Upload" />
        <Label>Motion style</Label>
        <MotionStrip value={motion} onChange={setMotion} />
        <Label>Motion example (optional)</Label>
        <T v="small" soft style={{ marginTop: -4 }}>
          Have a video you like? Add it and we copy the movement.
        </T>
        <ImageStrip items={[]} value={ref} onChange={setRef} upload="Add one" size={80} />
      </>
      {options}
      {pickedMotion ? (
        <Card
          style={{
            flexDirection: 'row',
            gap: 14,
            alignItems: 'center',
            marginTop: 6,
          }}>
          <LoopVideo
            source={pickedMotion.video}
            style={{
              width: 64,
              height: 80,
              borderRadius: 8,
              overflow: 'hidden',
            }}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="label">{[pickedMotion.name, len, sizeName].filter(Boolean).join(' · ')}</T>
            <T v="small" soft>
              {`The camera: ${pickedMotion.hint.toLowerCase()}.`}
            </T>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}
