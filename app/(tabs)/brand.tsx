import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Globe, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { ErrorState, Skeleton } from '@/components/states';
import { mockBrand, useStore } from '@/hooks/useStore';
import { live } from '@/lib/api/live';
import { ApiError } from '@/lib/api/errors';
import { queryClient } from '@/lib/api/query';
import { font, space } from '@/constants/theme';
import { AppBar, Btn, Card, Chip, Placeholder, Press, Row, Screen, T, TextLink, say } from '@/components/ui';

export const brandColours = mockBrand.colors;
const voiceOptions = ['Premium', 'Friendly', 'Playful', 'Bold', 'Calm', 'Expert', 'Warm', 'Witty'];

// True for dark colours like #0A0B00 (used for the letter on the logo tile).
const isDark = (hex: string) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  if (Number.isNaN(n)) return false;
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 110;
};

function Section({ title, children, onEdit }: { title: string; children: React.ReactNode; onEdit?: () => void }) {
  const { c } = useStore();
  return (
    <Card style={{ gap: 12 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h3">{title}</T>
        {onEdit ? (
          <Press onPress={onEdit} hitSlop={8}>
            <T v="bodyMed" color={c.link}>
              Edit
            </T>
          </Press>
        ) : null}
      </Row>
      {children}
    </Card>
  );
}

// 21 · Brand kit and 21b · Brand kit (empty)
export default function Brand() {
  const { c, brandKit, setBrandKit, brandLoading, devView, setDevView, brand: kit, isLive } = useStore();
  const lv = isLive('brand');
  const [site, setSite] = useState('');
  const [manual, setManual] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const b = kit ?? mockBrand;
  const [voiceLocal, setVoice] = useState<string[] | null>(null);
  // Live: the saved voice comes from the kit. Sample mode keeps edits on the screen.
  const voice = lv ? b.toneTags : (voiceLocal ?? b.toneTags);
  const [draft, setDraft] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [aboutDraft, setAboutDraft] = useState<string | null>(null);

  // Live: every edit goes to the backend (PATCH /brand-kit/), then the kits are read again.
  const save = async (patch: Parameters<typeof live.brand.update>[1], ok: string) => {
    if (!lv) return true;
    setBusy(true);
    try {
      await live.brand.update(b.id, patch);
      await queryClient.invalidateQueries({ queryKey: ['brand'] });
      say(ok);
      return true;
    } catch (e) {
      say("Couldn't save", ApiError.from(e).userMessage);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const create = async () => {
    if (!lv) return setBrandKit(true);
    setBusy(true);
    try {
      await live.brand.create({ name: name.trim() });
      await queryClient.invalidateQueries({ queryKey: ['brand'] });
    } catch (e) {
      say("Couldn't create it", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };
  const first = (b.name.trim()[0] ?? 'B').toUpperCase();
  const main = b.colors[0] ?? '#FFAA01';
  const ink = b.colors.find((x, i) => i > 0 && isDark(x)) ?? '#0A0B00';

  if (devView === 'loading' || devView === 'error' || (lv && brandLoading))
    return (
      <Screen header={<AppBar title="Brand kit" back={false} />} bottomSpace={150}>
        {devView === 'error' ? (
          <ErrorState kind="offline" onRetry={() => setDevView('filled')} help={false} />
        ) : (
          [70, 150, 110, 120].map((h, i) => (
            <Card key={i} style={{ gap: 12 }}>
              <Skeleton w="40%" h={18} />
              <Skeleton h={h - 30} r={12} />
            </Card>
          ))
        )}
      </Screen>
    );

  if (!brandKit || devView === 'empty')
    return (
      <Screen header={<AppBar title="Brand kit" back={false} />} bottomSpace={150}>
        <T v="h1">Build your brand kit in 10 seconds</T>
        <T soft>Add your website. We pull your logo, colours, fonts and tone, and use them in every photo, ad and video.</T>
        <Card style={{ gap: 12 }}>
          <T v="label">Your website</T>
          <Row gap={8}>
            <Row gap={8} style={{ flex: 1, backgroundColor: c.bg, borderRadius: 12, paddingHorizontal: 12, height: 50 }}>
              <Globe size={18} color={c.textMuted} />
              <TextInput
                value={site}
                onChangeText={setSite}
                placeholder="yourstore.com"
                placeholderTextColor={c.textMuted}
                autoCapitalize="none"
                keyboardType="url"
                style={{ flex: 1, fontFamily: font.body, fontSize: 16, color: c.text }}
              />
            </Row>
            <Btn label="Scan" small disabled={!site.includes('.')} onPress={() => router.push(`/brand/scan?site=${encodeURIComponent(site)}`)} style={{ paddingHorizontal: 22 }} />
          </Row>
        </Card>
        {manual ? (
          <Card style={{ gap: 12 }}>
            <T v="label">Brand name</T>
            <TextInput value={name} onChangeText={setName} placeholder="Your brand" placeholderTextColor={c.textMuted} style={{ fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.bg, borderRadius: 12, paddingHorizontal: 12, height: 50 }} />
            <Btn label={busy ? 'Creating…' : 'Create brand kit'} small disabled={busy || (lv && !name.trim())} onPress={create} />
          </Card>
        ) : (
          <TextLink label="No website? Add it manually" onPress={() => (lv ? setManual(true) : setBrandKit(true))} />
        )}
        {/* Picture goes under the input, so the website field sits high and is never behind the floating button or keyboard. */}
        <Placeholder h={180} label="Your website turns into your logo, colours and fonts" />
      </Screen>
    );

  return (
    <Screen header={<AppBar title="Brand kit" back={false} />} bottomSpace={150}>
      <Card onPress={() => router.push('/brand/switch')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {b.logo ? (
          <Image source={{ uri: b.logo }} style={{ width: 48, height: 48, borderRadius: 12 }} contentFit="contain" />
        ) : (
          <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: main, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: font.headBold, fontSize: 20, color: ink }}>{first}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <T v="label">{b.name}</T>
          <T v="small" muted>
            {b.website ? `${b.website.replace(/^https?:\/\//, '')} · from your website` : 'Added by hand'}
          </T>
        </View>
        <T v="bodyMed" color={c.link}>
          Switch
        </T>
      </Card>
      <Section title="Logo" onEdit={() => router.push(`/brand/scan?site=${encodeURIComponent(b.website ?? '')}`)}>
        <Row gap={10}>
          {b.logo ? (
            <Image source={{ uri: b.logo }} style={{ width: 76, height: 76, borderRadius: 12, backgroundColor: c.bg }} contentFit="contain" />
          ) : (
            <>
              <View style={{ width: 76, height: 76, borderRadius: 12, backgroundColor: main, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: font.headBold, fontSize: 28, color: ink }}>{first}</Text>
              </View>
              <View style={{ width: 76, height: 76, borderRadius: 12, backgroundColor: ink, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: font.headBold, fontSize: 28, color: main }}>{first}</Text>
              </View>
            </>
          )}
          <Press accessibilityLabel="Add logo" style={{ width: 76, height: 76, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
            <Plus size={22} color={c.textSoft} />
          </Press>
        </Row>
      </Section>
      <Section title="Colours" onEdit={() => router.push('/brand/colours')}>
        <Row gap={10}>
          {b.colors.map((x) => (
            <View key={x} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: x, borderWidth: 1, borderColor: c.line }} />
          ))}
        </Row>
      </Section>
      <Section title="Fonts" onEdit={() => router.push('/brand/fonts')}>
        <Row gap={10}>
          {[
            ['Heading', b.fonts?.heading ?? 'Archivo'],
            ['Body', b.fonts?.body ?? 'Inter Tight'],
          ].map(([k, v]) => (
            <View key={k} style={{ flex: 1, backgroundColor: c.bg, borderRadius: 12, padding: 12, gap: 2 }}>
              <T v="h2">Aa</T>
              <T v="small" muted>
                {k} · {v}
              </T>
            </View>
          ))}
        </Row>
      </Section>
      {/* Brand voice: shows what's saved. Tap the card or Edit to change it, then Save or Cancel. */}
      <Section
        title="Brand voice"
        onEdit={
          editing
            ? undefined
            : () => {
                setDraft(voice);
                setEditing(true);
              }
        }>
        {editing ? (
          <View style={{ gap: space.md }}>
            <T v="small" soft>
              Pick the words that sound like you. We use them when we write your ads.
            </T>
            <Row wrap gap={8}>
              {voiceOptions.map((v) => (
                <Chip key={v} onCard label={v} selected={draft.includes(v)} onPress={() => setDraft(draft.includes(v) ? draft.filter((x) => x !== v) : [...draft, v])} />
              ))}
            </Row>
            <Row gap={space.sm}>
              <Btn label="Cancel" variant="secondary" small style={{ flex: 1 }} onPress={() => setEditing(false)} />
              <Btn
                label="Save"
                small
                style={{ flex: 1 }}
                disabled={draft.length === 0 || busy}
                onPress={async () => {
                  if (!lv) {
                    setVoice(draft);
                    setEditing(false);
                    say('Brand voice saved');
                    return;
                  }
                  if (await save({ toneTags: draft }, 'Brand voice saved')) setEditing(false);
                }}
              />
            </Row>
          </View>
        ) : (
          <Press
            accessibilityLabel={`Brand voice: ${voice.join(', ') || 'not set'}. Tap to edit.`}
            onPress={() => {
              setDraft(voice);
              setEditing(true);
            }}>
            {voice.length ? (
              <Row wrap gap={8}>
                {voice.map((v) => (
                  <View key={v} style={{ backgroundColor: c.bg, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 }}>
                    <T v="label">{v}</T>
                  </View>
                ))}
              </Row>
            ) : (
              <T soft>Not set yet. Tap to pick how your brand sounds.</T>
            )}
          </Press>
        )}
      </Section>
      <Section title="About & audience" onEdit={lv && aboutDraft === null ? () => setAboutDraft(b.about ?? '') : undefined}>
        {aboutDraft !== null ? (
          <View style={{ gap: space.md }}>
            <TextInput
              value={aboutDraft}
              onChangeText={setAboutDraft}
              multiline
              maxLength={300}
              placeholder="Who do you sell to?"
              placeholderTextColor={c.textMuted}
              style={{ fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.bg, borderRadius: 12, padding: 12, minHeight: 90, textAlignVertical: 'top' }}
            />
            <Row gap={space.sm}>
              <Btn label="Cancel" variant="secondary" small style={{ flex: 1 }} onPress={() => setAboutDraft(null)} />
              <Btn label="Save" small style={{ flex: 1 }} disabled={busy} onPress={async () => ((await save({ about: aboutDraft.trim() }, 'Saved')) ? setAboutDraft(null) : undefined)} />
            </Row>
          </View>
        ) : (
          <T soft>{b.about ?? 'Not filled in yet. Tell us who you sell to, and every ad will talk to them.'}</T>
        )}
      </Section>
      {lv ? null : <TextLink label="Reset brand kit (test the empty state)" color={c.textMuted} onPress={() => setBrandKit(false)} />}
    </Screen>
  );
}
