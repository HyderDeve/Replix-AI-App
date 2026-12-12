import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Download, Pencil, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ReportLink } from '@/components/ReportLink';
import { cost, img } from '@/constants/data';
import { share, useSave } from '@/components/result';
import { ResultStates } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Chip, Press, Row, Screen, T, TextLink } from '@/components/ui';

const ratio: Record<string, number> = { '9:16': 9 / 16, '1:1': 1, '4:5': 4 / 5 };

function Action({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  const { c } = useStore();
  return (
  <Press onPress={onPress} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
    <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
    <T v="tiny">{label}</T>
  </Press>
  );
}

// 47 · Ad result. All sizes are made at once and saved in the Library.
export default function AdResult() {
  const { devView: stateView, c, job } = useStore();
  // Live: the ad the server made, at the size you asked for.
  const real = job?.outputs?.find((o) => o.image)?.image;
  const liveRatio = job?.request ? (ratio[job.request.aspect] ?? 16 / 9) : undefined;
  const save = useSave();
  const [size, setSize] = useState('4:5');
  if (stateView === 'loading' || stateView === 'error') return <ResultStates title='Your ad' what='ad' />;
  return (
    <Screen
      header={<AppBar title="Your ad" back={false} credits={false} right={<Press onPress={() => router.replace('/(tabs)')}><T v="label" color={c.link}>Done</T></Press>} />}
      footer={<Btn label={real ? 'Save' : 'Save all sizes'} icon={<Download size={18} color={c.onPrimary} />} onPress={() => (real ? save(undefined, [real]) : save('Saved 3 sizes'))} />}>
      <Row gap={8} style={{ justifyContent: 'center' }}>
        {(real && job?.request ? [job.request.aspect] : Object.keys(ratio)).map((r) => (
          <Chip key={r} label={r} selected={size === r} onPress={() => setSize(r)} />
        ))}
      </Row>
      <View style={{ alignItems: 'center' }}>
        <Image source={real ? { uri: real } : img.adResult} style={{ height: 380, aspectRatio: (real && liveRatio) || ratio[size], borderRadius: 14, maxWidth: '100%' }} contentFit="cover" />
      </View>
      <Row style={{ justifyContent: 'space-around' }}>
        <Action icon={<Download size={22} color={c.text} />} label="Save" onPress={() => save(undefined, real ? [real] : undefined)} />
        <Action icon={<Pencil size={22} color={c.text} />} label="Edit text · free" onPress={() => router.push('/result/edit-ad')} />
        <Action icon={<Share2 size={22} color={c.text} />} label="Share" onPress={() => share()} />
      </Row>
      <T v="small" muted center>
        {real ? 'Saved in your Library.' : 'All 3 sizes are ready and saved in your Library.'}
      </T>
      <ReportLink kind="ad" />
      <TextLink label={`Try another style · ${cost.ad} credits`} color={c.link} onPress={() => router.push('/create/ad')} />
    </Screen>
  );
}
