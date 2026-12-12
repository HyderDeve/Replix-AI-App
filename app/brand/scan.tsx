import { router, useLocalSearchParams } from 'expo-router';
import { Globe } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AppBar, Btn, Card, Placeholder, Row, Screen, Steps, T, say } from '@/components/ui';
import { useStore } from '@/hooks/useStore';
import { ApiError } from '@/lib/api/errors';
import { live, paletteColors } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';
import type { BrandInfo } from '@/lib/api/types';

const sampleFound = ['#FFAA01', '#FFFDFB', '#0A0B00', '#333333', '#E89528'];

// 62 · Reading your website → 21 Brand kit.
// Live: POST /brand-kit/extract reads the site (logo, colours, fonts, tone) and saves it as a new kit.
export default function Scan() {
  const { c, setBrandKit, isLive } = useStore();
  const lv = isLive('brand');
  const { site } = useLocalSearchParams<{ site?: string }>();
  const [step, setStep] = useState(0);
  const [kit, setKit] = useState<BrandInfo | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, lv ? 3 : 5)), 1100);
    return () => clearInterval(t);
  }, [lv]);

  useEffect(() => {
    if (!lv || started.current) return;
    started.current = true;
    if (!site?.trim()) {
      say('Add a website first', 'Type your website on the Brand kit tab, then scan it.');
      router.back();
      return;
    }
    live.brand
      .scan(site.trim())
      .then(async (k) => {
        setKit(k);
        setStep(5);
        await queryClient.invalidateQueries({ queryKey: ['brand'] });
        setTimeout(() => router.back(), 700);
      })
      .catch((e) => {
        say("Couldn't read that website", ApiError.from(e).userMessage);
        router.back();
      });
  }, [lv, site]);

  useEffect(() => {
    if (!lv && step >= 5) {
      setBrandKit(true);
      router.back();
    }
  }, [lv, step, setBrandKit]);

  const found = kit ? paletteColors(kit.palette) : lv ? [] : sampleFound;
  return (
    <Screen header={<AppBar title="Brand kit" credits={false} />} footer={<Btn label="Cancel" variant="secondary" onPress={() => router.back()} />}>
      <Placeholder h={170} label="Reading your website…" />
      <Row gap={10} style={{ backgroundColor: c.card, borderRadius: 14, padding: 14 }}>
        <Globe size={18} color={c.textSoft} />
        <T v="bodyMed" style={{ flex: 1 }}>
          {site || 'glowco.com'}
        </T>
      </Row>
      <T v="h1">{kit ? 'Brand kit ready' : 'Reading your website'}</T>
      <Card>
        <Steps items={['Finding your logo', 'Picking your colours', 'Reading your fonts', 'Writing your brand voice']} active={Math.min(step, 4)} />
      </Card>
      {found.length ? (
        <Card style={{ gap: 10 }}>
          <T v="label">Found so far</T>
          <Row gap={8}>
            {found.map((x) => (
              <View key={x} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: x, borderWidth: 1, borderColor: c.line }} />
            ))}
          </Row>
        </Card>
      ) : null}
      <T v="small" muted>
        About 10 seconds. You can leave this screen. We'll keep reading and fill your kit.
      </T>
    </Screen>
  );
}
