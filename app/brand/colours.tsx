import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Btn, Press, Row, Sheet, T, say } from '@/components/ui';
import { font } from '@/constants/theme';
import { useStore } from '@/hooks/useStore';
import { ApiError } from '@/lib/api/errors';
import { emptyPalette, live } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';
import type { Palette } from '@/lib/api/types';

const SLOTS = [
  ['primary', 'Primary'],
  ['secondary', 'Secondary'],
  ['accent', 'Accent'],
  ['background', 'Background'],
  ['text', 'Text'],
] as const;

const HEX = /^#[0-9a-fA-F]{6}$/;
const norm = (v: string) => (v.startsWith('#') ? v : '#' + v).toUpperCase();

// 63 · Edit colours (sheet). Live: five named slots plus extras, saved with PATCH /brand-kit/ (hex like #FFAA01).
export default function Colours() {
  const { c, brand, isLive } = useStore();
  const lv = isLive('brand');
  const [palette, setPalette] = useState<Palette>(brand?.palette ?? emptyPalette());
  const [on, setOn] = useState<string>('primary');
  const [busy, setBusy] = useState(false);

  const setSlot = (slot: (typeof SLOTS)[number][0], value: string) => setPalette((p) => ({ ...p, [slot]: value.trim() ? norm(value.trim()) : null }));
  const bad = [...SLOTS.map(([k]) => palette[k]), ...palette.extras].some((x) => x && !HEX.test(x));

  const save = async () => {
    if (!lv || !brand) return router.back();
    setBusy(true);
    try {
      await live.brand.update(brand.id, { palette });
      await queryClient.invalidateQueries({ queryKey: ['brand'] });
      router.back();
    } catch (e) {
      say("Couldn't save colours", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title="Colours" footer={<Btn label={busy ? 'Saving…' : 'Save colours'} disabled={busy || bad} onPress={save} />}>
      <T soft>Used in every photo, ad and video. Type a colour like #FFAA01.</T>
      {SLOTS.map(([key, name]) => {
        const hex = palette[key];
        return (
          <Press key={key} onPress={() => setOn(key)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.card, borderRadius: 14, padding: 12, borderWidth: 1.5, borderColor: on === key ? c.primaryDark : 'transparent' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: hex && HEX.test(hex) ? hex : c.bg, borderWidth: 1, borderColor: c.line }} />
            <View style={{ flex: 1 }}>
              <T v="label">{name}</T>
              <TextInput
                value={hex ?? ''}
                onChangeText={(v) => setSlot(key, v)}
                onFocus={() => setOn(key)}
                placeholder="Not set"
                placeholderTextColor={c.textMuted}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={7}
                style={{ fontFamily: font.body, fontSize: 14, color: hex && !HEX.test(hex) ? c.danger : c.textSoft, padding: 0 }}
              />
            </View>
          </Press>
        );
      })}
      {palette.extras.map((hex, i) => (
        <Row key={i} gap={14} style={{ backgroundColor: c.card, borderRadius: 14, padding: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: HEX.test(hex) ? hex : c.bg, borderWidth: 1, borderColor: c.line }} />
          <TextInput
            value={hex}
            onChangeText={(v) => setPalette((p) => ({ ...p, extras: p.extras.map((x, j) => (j === i ? norm(v.trim()) : x)) }))}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            style={{ flex: 1, fontFamily: font.body, fontSize: 14, color: HEX.test(hex) ? c.textSoft : c.danger, padding: 0 }}
          />
          <Press onPress={() => setPalette((p) => ({ ...p, extras: p.extras.filter((_, j) => j !== i) }))} hitSlop={8}>
            <T v="bodyMed" color={c.link}>
              Remove
            </T>
          </Press>
        </Row>
      ))}
      <Btn
        label="Add colour"
        variant="secondary"
        small
        disabled={palette.extras.length >= 8}
        icon={<Plus size={16} color={c.text} />}
        onPress={() => setPalette((p) => ({ ...p, extras: [...p.extras, '#'] }))}
      />
    </Sheet>
  );
}
