import { router } from 'expo-router';
import { Check, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Press, Sheet, T, say } from '@/components/ui';
import { font, light } from '@/constants/theme';
import { useStore } from '@/hooks/useStore';
import { ApiError } from '@/lib/api/errors';
import { live } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';

// 65 · Switch brand (sheet). Live: the kits come from GET /brand-kit/all and the pick is saved with
// PATCH /brand-kit/{id}/activate (the active kit is the one used for new work).
export default function Switch() {
  const { c, brands, isLive } = useStore();
  const lv = isLive('brand');
  const [busy, setBusy] = useState(false);
  const [mockOn, setMockOn] = useState(0);
  const list = lv
    ? brands.map((b) => ({ id: b.id, name: b.name, sub: b.website?.replace(/^https?:\/\//, '') ?? 'Added by hand', color: b.colors[0] ?? '#FFAA01', on: b.isDefault }))
    : [
        ['Glow Co.', 'glowco.com', '#FFAA01'],
        ['Mint Leaf Tea', 'mintleaftea.com', '#7BC47F'],
        ['Paws & Co.', 'pawsandco.store', '#F08A5D'],
      ].map(([name, sub, color], i) => ({ id: String(i), name, sub, color, on: mockOn === i }));

  const pick = async (id: string, i: number) => {
    if (!lv) {
      setMockOn(i);
      setTimeout(() => router.back(), 150);
      return;
    }
    setBusy(true);
    try {
      await live.brand.setDefault(id);
      await queryClient.invalidateQueries({ queryKey: ['brand'] });
      router.back();
    } catch (e) {
      say("Couldn't switch brand", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title="Switch brand" footer={<Btn label="Add a brand" variant="secondary" icon={<Plus size={18} color={c.text} />} onPress={() => router.replace('/brand/scan')} />}>
      <T soft>Each brand keeps its own logo, colours, fonts and tone.</T>
      {list.map((b, i) => (
        <Press key={b.id} disabled={busy} onPress={() => pick(b.id, i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.card, borderRadius: 14, padding: 12 }}>
          <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: b.color, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: font.headBold, fontSize: 20, color: light.text }}>{b.name[0]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <T v="label">{b.name}</T>
            <T v="small" muted>
              {b.sub}
            </T>
          </View>
          {b.on ? <Check size={20} color={c.primary} strokeWidth={3} /> : null}
        </Press>
      ))}
    </Sheet>
  );
}
