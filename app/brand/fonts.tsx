import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Btn, Press, Sheet, T, say } from '@/components/ui';
import { useStore } from '@/hooks/useStore';
import { ApiError } from '@/lib/api/errors';
import { live } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';

const base = [
  ['Playfair Display', 'Elegant serif'],
  ['DM Serif Display', 'Elegant'],
  ['Montserrat', 'Modern'],
  ['Inter', 'Clean and easy to read'],
];

function List({ names, v, set }: { names: string[][]; v: string; set: (n: string) => void }) {
  const { c } = useStore();
  return (
    <View style={{ gap: 8 }}>
      {names.map(([n, s]) => (
        <Press key={n} onPress={() => set(n)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.card, borderRadius: 14, padding: 12, borderWidth: 1.5, borderColor: v === n ? c.primaryDark : 'transparent' }}>
          <T v="h2">Aa</T>
          <View>
            <T v="label">{n}</T>
            <T v="small" muted>
              {s}
            </T>
          </View>
        </Press>
      ))}
    </View>
  );
}

// 64 · Edit fonts (sheet). Pick from a list (the fonts read from the website come first); saved with PATCH /brand-kit/.
export default function Fonts() {
  const { brand, isLive } = useStore();
  const lv = isLive('brand');
  const found = brand?.fonts;
  const withFound = (pick: string | undefined) => (pick && !base.some(([n]) => n === pick) ? [[pick, 'From your website'], ...base] : base);
  const [head, setHead] = useState(found?.heading ?? base[0][0]);
  const [body, setBody] = useState(found?.body ?? base[3][0]);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!lv || !brand) return router.back();
    setBusy(true);
    try {
      await live.brand.update(brand.id, { fonts: { heading: head, body } });
      await queryClient.invalidateQueries({ queryKey: ['brand'] });
      router.back();
    } catch (e) {
      say("Couldn't save fonts", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title="Fonts" footer={<Btn label={busy ? 'Saving…' : 'Save fonts'} disabled={busy} onPress={save} />}>
      <T v="h3">Heading font</T>
      <List names={withFound(found?.heading)} v={head} set={setHead} />
      <T v="h3">Body font</T>
      <List names={withFound(found?.body)} v={body} set={setBody} />
    </Sheet>
  );
}
