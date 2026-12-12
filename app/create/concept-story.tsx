import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowDown, ArrowUp, Music, RefreshCw, Mic, Type } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { live } from '@/lib/api/live';
import { photoLooks, scenes } from '@/constants/catalog';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Card, Label, Press, Row, say, Screen, T } from '@/components/ui';

type Frame = { id: string; beat: string; move: string; image: any; check?: string };

const pic = (list: { id: string; image: any }[], id: string) => list.find((x) => x.id === id)?.image;
const seedFrames: Frame[] = [
  { id: 'a', beat: 'Hook', move: 'Slow push in on her face.', image: pic(photoLooks, 'morning-routine') },
  { id: 'b', beat: 'The problem', move: 'Quick pan across the messy counter.', image: pic(scenes, 'bathroom-vanity'), check: 'The bottle label is hard to read' },
  { id: 'c', beat: 'The product', move: 'Close-up, the drop falls in slow motion.', image: pic(photoLooks, 'golden-skin') },
  { id: 'd', beat: 'Ending', move: 'Pull back, she smiles. Logo appears.', image: pic(photoLooks, 'hold-out') },
];

// 26c · Concept ad: check your scenes. Comes AFTER the stills are made (from the making screen),
// same as the web's "Check your frames": redo (with a note), move, check the sound, then approve.
// Nothing is animated until you approve.
export default function ConceptStory() {
  const { c, job, setJob } = useStore();
  // Live: empty until the server's scenes arrive (never flash the samples).
  const [frames, setFrames] = useState<Frame[]>(job?.jobId ? [] : seedFrames);
  const [redos, setRedos] = useState(3);
  const [open, setOpen] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [vo, setVo] = useState('Thirty seconds. That’s all it takes.');
  const [music, setMusic] = useState('Upbeat, light piano and claps');
  const [tagline, setTagline] = useState('Glow that lasts.');
  const len = job?.detail ?? '15s';
  // Live: the server's stills, shots and sound; every change goes to the server, then we read it again.
  const liveId = job?.jobId;
  const [approving, setApproving] = useState(false);
  const load = useCallback(
    async (first = false) => {
      if (!liveId) return;
      const r = (await live.jobs.get(liveId)).review;
      if (!r) return;
      setFrames(
        r.frames.map((uri, i) => ({
          id: String(i),
          beat: r.shots[i]?.beat ?? '',
          move: r.shots[i]?.motion || r.shots[i]?.frame || '',
          image: { uri },
          check: r.issues[i]?.length ? r.issues[i].join('; ') : undefined,
        })),
      );
      setRedos(r.redosLeft);
      if (first && r.sound) {
        setVo(r.sound.voiceover);
        setMusic(r.sound.music);
        setTagline(r.sound.tagline);
      }
    },
    [liveId],
  );
  useEffect(() => {
    // Reads the server once on open; state is only set after the reply arrives.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(true).catch((e) => say("Couldn't load your scenes", e instanceof Error ? e.message : String(e)));
  }, [load]);
  const act = async (id: string | null, a: Parameters<typeof live.jobs.concept>[1]) => {
    if (!liveId) return;
    setBusy(id);
    try {
      await live.jobs.concept(liveId, a);
      await load();
      setOpen(null);
    } catch (e) {
      say("Couldn't change that scene", e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const redo = (f: Frame, i: number) => {
    if (liveId) return void act(f.id, { action: 'redo', index: i, ...(notes[f.id]?.trim() ? { note: notes[f.id].trim().slice(0, 200) } : {}) });
    setBusy(f.id);
    setTimeout(() => {
      const next = scenes[(i * 5 + redos * 3) % scenes.length].image;
      setFrames((fs) => fs.map((x) => (x.id === f.id ? { ...x, image: next, check: undefined } : x)));
      setRedos((r) => r - 1);
      setBusy(null);
      setOpen(null);
    }, 1400);
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= frames.length) return;
    if (liveId) return void act(frames[i].id, { action: 'move', index: i, dir: d });
    const fs = [...frames];
    [fs[i], fs[j]] = [fs[j], fs[i]];
    setFrames(fs);
  };
  const approve = async () => {
    if (liveId) {
      setApproving(true);
      try {
        if (vo.trim() && music.trim()) await live.jobs.concept(liveId, { action: 'sound', voiceover: vo.trim().slice(0, 600), music: music.trim().slice(0, 300), tagline: tagline.trim().slice(0, 80) });
        await live.jobs.concept(liveId, { action: 'plan' });
        await live.jobs.concept(liveId, { action: 'approve' });
      } catch (e) {
        setApproving(false);
        return say("Couldn't make the video yet", e instanceof Error ? e.message : String(e));
      }
    }
    if (job) setJob({ ...job, phase: 'video' });
    router.replace('/making');
  };

  const field = { fontFamily: font.body, fontSize: 15, color: c.text, backgroundColor: c.bg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 } as const;

  return (
    <Screen
      header={<AppBar title="Check your scenes" credits={false} />}
      footer={
        <View style={{ gap: 6 }}>
          <Btn label={approving ? 'Starting the video…' : 'Approve and make the video'} disabled={approving} onPress={approve} />
          <T v="tiny" muted center>
            Already paid. Don't approve within 2 hours? Your credits come back.
          </T>
        </View>
      }>
      <T soft>
        These scenes become your {len} ad, in this order. Redo any that aren't right ({redos} free {redos === 1 ? 'redo' : 'redos'} left) or move them. Nothing is turned into video until you approve.
      </T>

      {frames.length === 0 ? <ActivityIndicator color={c.textMuted} style={{ marginVertical: 40 }} /> : null}
      {frames.map((f, i) => (
        <Card key={f.id} style={{ padding: 10, gap: 10 }}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <View>
              <Image source={f.image} style={{ width: 96, height: 128, borderRadius: 12, backgroundColor: c.cardAlt }} contentFit="cover" />
              {busy === f.id ? (
                <View style={{ position: 'absolute', inset: 0, borderRadius: 12, backgroundColor: c.veil, alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator color={c.textMuted} />
                </View>
              ) : null}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <T v="label">
                Scene {i + 1} · {['0–4s', '4–8s', '8–12s', '12–15s'][i] ?? ''}
              </T>
              <T v="small" style={{ fontFamily: font.bodySemi }}>
                {f.beat}
              </T>
              <T v="small" soft>
                Movement: {f.move}
              </T>
              {f.check ? (
                <View style={{ backgroundColor: c.warnSoft, borderRadius: 8, padding: 8, gap: 4, marginTop: 2 }}>
                  <T v="tiny" color={c.warn}>
                    Check this: {f.check}
                  </T>
                  <Press onPress={() => (liveId ? act(f.id, { action: 'accept', index: i }) : setFrames(frames.map((x) => (x.id === f.id ? { ...x, check: undefined } : x))))}>
                    <T v="tiny" color={c.warn} style={{ fontFamily: font.bodySemi, textDecorationLine: 'underline' }}>
                      It's fine, use it
                    </T>
                  </Press>
                </View>
              ) : null}
            </View>
            <View style={{ gap: 6 }}>
              <Press accessibilityLabel={`Move scene ${i + 1} earlier`} disabled={i === 0} onPress={() => move(i, -1)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: i === 0 ? 0.35 : 1 }}>
                <ArrowUp size={16} color={c.text} />
              </Press>
              <Press accessibilityLabel={`Move scene ${i + 1} later`} disabled={i === frames.length - 1} onPress={() => move(i, 1)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: i === frames.length - 1 ? 0.35 : 1 }}>
                <ArrowDown size={16} color={c.text} />
              </Press>
            </View>
          </Row>
          {open === f.id ? (
            <View style={{ gap: 8 }}>
              <TextInput
                autoFocus
                value={notes[f.id] ?? ''}
                onChangeText={(t) => setNotes({ ...notes, [f.id]: t })}
                placeholder="What to change (optional), e.g. make it brighter"
                placeholderTextColor={c.textMuted}
                style={field}
              />
              <Row gap={8}>
                <Btn small label="Cancel" variant="secondary" style={{ flex: 1 }} onPress={() => setOpen(null)} />
                <Btn small label="Redo this scene" style={{ flex: 1.4 }} disabled={redos < 1} onPress={() => redo(f, i)} />
              </Row>
            </View>
          ) : (
            <Press disabled={redos < 1 || !!busy} onPress={() => setOpen(f.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', opacity: redos < 1 ? 0.4 : 1 }}>
              <RefreshCw size={15} color={c.link} />
              <T v="small" color={c.link} style={{ fontFamily: font.bodySemi }}>
                Redo this scene
              </T>
            </Press>
          )}
        </Card>
      ))}

      <Label>Sound</Label>
      <Card style={{ gap: 12 }}>
        <Row gap={8}>
          <Mic size={16} color={c.textSoft} />
          <T v="small" soft>
            What the narrator says
          </T>
        </Row>
        <TextInput value={vo} onChangeText={setVo} multiline style={[field, { minHeight: 60, textAlignVertical: 'top' }]} />
        <Row gap={8}>
          <Music size={16} color={c.textSoft} />
          <T v="small" soft>
            What the music sounds like
          </T>
        </Row>
        <TextInput value={music} onChangeText={setMusic} style={field} />
        <Row gap={8}>
          <Type size={16} color={c.textSoft} />
          <T v="small" soft>
            Tagline on the end card
          </T>
        </Row>
        <TextInput value={tagline} onChangeText={setTagline} placeholder="A few words, e.g. Become the light." placeholderTextColor={c.textMuted} style={field} />
        <View style={{ height: 90, borderRadius: 12, backgroundColor: c.mediaBg, alignItems: 'center', justifyContent: 'center', padding: 12 }}>
          <T v="h3" color={c.onMedia} center>
            {tagline || 'Your tagline'}
          </T>
          <T v="tiny" color={c.onMediaSoft}>
            End card
          </T>
        </View>
      </Card>
    </Screen>
  );
}
