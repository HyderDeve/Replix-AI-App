import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { characters, scenes } from '@/constants/catalog';
import { cost } from '@/constants/data';
import { useGenerate } from '@/hooks/useGenerate';
import { builtIn, seconds } from '@/lib/jobreq';
import { AiField, ImageStrip } from '@/components/pickers';
import { CreditsNotice } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { ugcTemplates } from '@/components/video';
import { AppBar, Btn, Card, Chip, Label, Press, ProductRow, Row, Screen, T } from '@/components/ui';

const ideas = [
  'A guy drinks our energy drink and gets so charged that when a mosquito bites him, the mosquito gets shocked.',
  'A busy mum has 30 seconds to get ready. One drop of our serum and she walks out glowing.',
  'Everyone at the party is on their phone, until someone opens our snack and the whole room turns around.',
];
const endings = [
  'The mosquito flies off with tiny lightning bolts. Logo and tagline.',
  'She winks at the mirror. Close-up of the bottle and the tagline.',
  'Everyone is sharing the bag. The last chip is the logo.',
];
const scripts = [
  'Voiceover: "Some energy is just too much… for them." Tagline: Stay charged.',
  'Voiceover: "Thirty seconds. That\'s all it takes." Tagline: Glow that lasts.',
];

// 26 · Concept ad (web: Video studio → Concept Ads). Steps: Product → Concept → Generate.
// The scenes don't exist yet here. After "Make my scenes" the AI draws the stills, then you check
// them (26c) and only after you approve are they turned into the video.
export default function Concept() {
  const { c, hasProduct } = useStore();
  const generate = useGenerate();
  const [idea, setIdea] = useState('');
  const [ending, setEnding] = useState('');
  const [feel, setFeel] = useState<string | null>(null);
  const [who, setWho] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [script, setScript] = useState('');
  const [cast, setCast] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [len, setLen] = useState<string | null>(null);
  const total = len ? cost.concept[len] : 0;
  const ready = hasProduct && idea.trim().length > 0 && !!len;
  const label = !hasProduct ? 'Add your product' : !idea.trim() ? 'Write your idea first' : !len ? 'Pick a length' : `Make my scenes · ${total} credits`;

  return (
    <Screen
      header={<AppBar title="Concept ad" />}
      footer={
        <Btn
          label={label}
          disabled={!!hasProduct && !ready}
          onPress={() =>
            generate({
              tool: 'concept',
              label: 'Concept ad',
              credits: total,
              detail: len ?? '',
              phase: 'stills',
              preview: ugcTemplates[4].video,
              prompt: [idea, ending, script].join('\n'),
              request: {
                studio: 'concept',
                kind: 'video',
                aspect: '9:16',
                count: 1,
                seconds: seconds(len),
                inputs: {
                  studio: 'concept',
                  concept: (who ? `${idea.trim()} (for ${who.toLowerCase()})` : idea.trim()).slice(0, 600),
                  climax: ending.trim().slice(0, 400),
                  emotion: feel ?? '',
                  script: script.trim().slice(0, 600),
                  character: cast ? builtIn('character', characters.find((x) => x.id === cast)!) : null,
                  scene: place ? builtIn('scene', scenes.find((x) => x.id === place)!) : null,
                },
              },
            })
          }
        />
      }>
      <ProductRow />
      <CreditsNotice />
      <Label>Your idea</Label>
      <T v="small" soft style={{ marginTop: -4 }}>
        One or two lines about what happens. No idea? Let AI suggest one.
      </T>
      <View>
        <AiField field="idea" value={idea} onChange={setIdea} placeholder={`e.g. ${ideas[0]}`} ai="Suggest with AI" samples={ideas} />
      </View>
      <Label>How it ends (optional)</Label>
      <View>
        <AiField field="ending" value={ending} onChange={setEnding} minHeight={56} placeholder="What's the payoff at the end?" ai="Suggest with AI" samples={endings} />
      </View>
      <Label>The feeling (optional)</Label>
      <Row wrap gap={8}>
        {[
          ['Humor', '😜'],
          ['Desire', '💎'],
          ['FOMO', '⏳'],
          ['Pride', '🥹'],
          ['Nostalgia', '📼'],
          ['Relief', '🔥'],
        ].map(([x, e]) => (
          <Chip key={x} label={`${e}  ${x}`} selected={feel === x} onPress={() => setFeel(feel === x ? null : x)} />
        ))}
      </Row>
      <Label>Who is it for? (optional)</Label>
      <Row wrap gap={8}>
        {['Busy mums', 'Students', 'Gym goers', 'Gift buyers', 'Everyone'].map((x) => (
          <Chip key={x} label={x} selected={who === x} onPress={() => setWho(who === x ? null : x)} />
        ))}
      </Row>
      <Label>Length</Label>
      <Row wrap gap={8}>
        {Object.keys(cost.concept).map((l) => (
          <Chip key={l} label={l} selected={len === l} onPress={() => setLen(l)} />
        ))}
      </Row>

      {/* Extra controls hidden by default so the screen stays simple. */}
      <Press onPress={() => setMore(!more)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 }}>
        <View style={{ gap: 2 }}>
          <T v="h3">More options</T>
          <T v="small" muted>
            Script, who's in it, where it happens
          </T>
        </View>
        {more ? <ChevronUp size={22} color={c.textSoft} /> : <ChevronDown size={22} color={c.textSoft} />}
      </Press>
      {more ? (
        <>
          <Label>Script (optional)</Label>
          <View>
            <AiField field="story" value={script} onChange={setScript} minHeight={64} placeholder="Lines, voiceover or dialogue for the whole ad." samples={scripts} />
          </View>
          <Label>Who's in it (optional)</Label>
          <ImageStrip items={characters} value={cast} onChange={setCast} optional noneLabel="AI picks" upload="Upload" />
          <Label>Where it happens (optional)</Label>
          <ImageStrip items={scenes} value={place} onChange={setPlace} optional noneLabel="AI picks" upload="Upload" />
        </>
      ) : null}

      <Card style={{ gap: 6, backgroundColor: c.cardAlt }}>
        <T v="label">What happens next</T>
        <T v="small" soft>
          1. AI draws every scene of your ad as a photo.{'\n'}2. You check them: redo or move any scene, change the voice and music.{'\n'}3. You approve, then we turn them into the video.
        </T>
        <T v="small" soft>
          Don't approve within 2 hours? Your credits come back.
        </T>
      </Card>
    </Screen>
  );
}
