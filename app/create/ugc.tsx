import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { characters, scenes } from '@/constants/catalog';
import { cost } from '@/constants/data';
import { useGenerate } from '@/hooks/useGenerate';
import { builtIn, seconds } from '@/lib/jobreq';
import { AiField, ImageStrip } from '@/components/pickers';
import { CreditsNotice } from '@/components/states';
import { GenSheet } from '@/components/gensheet';
import { useStore } from '@/hooks/useStore';
import { space } from '@/constants/theme';
import { AppBar, Btn, Chip, Label, ProductRow, Row, Screen, Segmented, T } from '@/components/ui';
import { ugcFilters, ugcTemplates, VideoTemplate, VideoTemplateGrid } from '@/components/video';

const scriptSamples = [
  "Okay, I wasn't expecting this… I've used it for a week and my skin feels so soft. Link's below!",
  "Three things I love about this: it's light, it smells amazing, and it actually works. Try it.",
  "POV: you finally found the one that works. I'm never going back.",
];

// 26b · UGC creator ad (web: Video studio → AI UGC Ads). One screen, no "shots" step:
// the creator films it in one go. Templates = creator style is set, you add the product (script optional).
// Your own = pick a creator + a place + what they say.
export default function Ugc() {
  const { plan, hasProduct } = useStore();
  const generate = useGenerate();
  const [mode, setMode] = useState<'templates' | 'custom'>('templates');
  const [tpl, setTpl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [creator, setCreator] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [cut, setCut] = useState<string | null>(null);
  const [script, setScript] = useState('');
  const [len, setLen] = useState<string | null>(null);
  const total = len ? cost.ugc[len] : 0;

  const pick = (t: VideoTemplate) => {
    if (t.pro && plan === 'free') return router.push('/paywall');
    setTpl(t.id);
    setOpen(true);
  };

  const need = !hasProduct ? 'Add your product' : mode === 'templates' ? !tpl && 'Pick a style' : !creator ? 'Pick a creator' : !place ? 'Pick a place' : !script.trim() && 'Write what they say';
  const need2 = need || (hasProduct && !len ? 'Pick a length' : false);
  const ready = hasProduct && !need2;
  const detail = mode === 'templates' ? (ugcTemplates.find((t) => t.id === tpl)?.name ?? '') : (characters.find((x) => x.id === creator)?.name ?? 'Your creator');

  const make = () => {
    setOpen(false);
    generate({
      tool: 'ugc',
      label: 'UGC creator ad',
      credits: total,
      detail: `${detail} · ${len}`,
      prompt: script,
      request: {
        studio: 'ugc',
        kind: 'video',
        aspect: '9:16',
        count: 1,
        seconds: seconds(len),
        inputs:
          mode === 'templates'
            ? { studio: 'ugc', mode: 'templates', templateId: `ugc_${tpl}`, script: script.trim() }
            : {
                studio: 'ugc',
                mode: 'custom',
                script: script.trim(),
                character: creator ? builtIn('character', characters.find((x) => x.id === creator)!) : null,
                scene: place ? builtIn('scene', scenes.find((x) => x.id === place)!) : null,
                transition: cut ?? 'Auto',
              },
      },
      preview: (ugcTemplates.find((t) => t.id === tpl) ?? ugcTemplates[0]).video,
    });
  };
  const scriptField = (
    <View>
      <AiField field="script" value={script} onChange={setScript} placeholder="e.g. I've used it for a week and my skin feels so soft…" samples={scriptSamples} />
    </View>
  );
  const lengthChips = (
    <Row wrap gap={8}>
      {Object.keys(cost.ugc).map((l) => (
        <Chip key={l} label={l} selected={len === l} onPress={() => setLen(l)} />
      ))}
    </Row>
  );

  // Templates: just the grid. Tap one and a sheet asks for the product, script and length.
  if (mode === 'templates')
    return (
      <Screen header={<AppBar title="UGC creator ad" />}>
        <Segmented
          options={[
            { key: 'templates', label: 'Templates' },
            { key: 'custom', label: 'Your own' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <VideoTemplateGrid items={ugcTemplates} filters={ugcFilters} value={tpl} onPick={pick} />
        <GenSheet tpl={open ? (ugcTemplates.find((t) => t.id === tpl) ?? null) : null} onClose={() => setOpen(false)} cta={need2 || `Make my video · ${total} credits`} disabled={!ready} onGenerate={make}>
          <View style={{ gap: space.sm }}>
            <Label>What should they say? (optional)</Label>
            <T v="small" soft>
              Leave it empty and AI writes it for you.
            </T>
            {scriptField}
          </View>
          <View style={{ gap: space.sm }}>
            <Label>Length</Label>
            {lengthChips}
          </View>
        </GenSheet>
      </Screen>
    );

  return (
    <Screen header={<AppBar title="UGC creator ad" />} footer={<Btn label={need2 || `Make my video · ${total} credits`} disabled={!!hasProduct && !ready} onPress={make} />}>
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
        <Label>Creator</Label>
        <T v="small" soft style={{ marginTop: -4 }}>
          The person who shows your product. Or upload one person looking at the camera, hands free.
        </T>
        <ImageStrip items={characters} value={creator} onChange={setCreator} upload="Upload" />
        <Label>Where they film</Label>
        <T v="small" soft style={{ marginTop: -4 }}>
          A real room looks most natural: a bedroom, kitchen or desk.
        </T>
        <ImageStrip items={scenes} value={place} onChange={setPlace} upload="Upload" />
        <Label>Cuts between clips (optional)</Label>
        <T v="small" soft style={{ marginTop: -4 }}>
          Leave it and we pick the cut that fits.
        </T>
        <Row wrap gap={8}>
          {['Cut', 'Whip pan', 'Zoom', 'Match cut'].map((x) => (
            <Chip key={x} label={x} selected={cut === x} onPress={() => setCut(cut === x ? null : x)} />
          ))}
        </Row>
      </>
      <Label>What should they say?</Label>
      {scriptField}
      <Label>Length</Label>
      {lengthChips}
      <T v="small" muted>
        Made vertical (9:16) for Reels, TikTok and Stories.
      </T>
    </Screen>
  );
}
