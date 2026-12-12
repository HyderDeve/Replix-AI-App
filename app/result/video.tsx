import { useVideoPlayer, VideoView } from 'expo-video';
import { router } from 'expo-router';
import { Download, Pause, Send, Play, RefreshCw, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ReportLink } from '@/components/ReportLink';
import { share, useSave } from '@/components/result';
import { ResultStates } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { shortTemplates } from '@/components/video';
import { space } from '@/constants/theme';
import { AppBar, Btn, Press, Row, Screen, T, TextLink } from '@/components/ui';

function Action({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  const { c } = useStore();
  return (
  <Press onPress={onPress} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
    <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
    <T v="tiny">{label}</T>
  </Press>
  );
}

// 28 · Video result and share. Edit is left out until we decide on video editing.
export default function VideoResult() {
  const { devView: stateView, c, job } = useStore();
  const save = useSave();
  const [playing, setPlaying] = useState(true);
  // Live: the video the server made. Sample mode: a real Replix sample (the template that was picked).
  const real = job?.outputs?.find((o) => o.video)?.video;
  const player = useVideoPlayer(real ? { uri: real } : (job?.preview ?? shortTemplates[0].video), (p) => {
    p.loop = true;
    p.play();
  });
  const toggle = () => {
    if (playing) player.pause();
    else player.play();
    setPlaying(!playing);
  };
  const redoRoute = job?.tool === 'ugc' ? '/create/ugc' : job?.tool === 'concept' ? '/create/concept' : '/create/video';
  if (stateView === 'loading' || stateView === 'error') return <ResultStates title='Your video' video />;
  return (
    <Screen
      header={<AppBar title={job?.label ?? 'Your video'} back={false} credits={false} right={<Press onPress={() => router.replace('/(tabs)')}><T v="label" color={c.link}>Done</T></Press>} />}
      footer={
        <View style={{ gap: space.md }}>
          <Btn label="Share to Instagram" icon={<Send size={20} color={c.onPrimary} />} onPress={() => share('My new ad, made with Replix AI')} />
          <Btn label="Make another" variant="secondary" onPress={() => router.replace('/(tabs)')} />
        </View>
      }>
      <Press onPress={toggle} style={{ height: 460, borderRadius: 18, overflow: 'hidden', backgroundColor: c.mediaBg }}>
        <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} pointerEvents="none" />
        {!playing ? (
          <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.mediaChip, alignItems: 'center', justifyContent: 'center' }}>
              <Play size={28} color={c.onMediaChip} fill={c.onMediaChip} />
            </View>
          </View>
        ) : (
          <View style={{ position: 'absolute', right: 12, bottom: 12, backgroundColor: c.scrim, borderRadius: 14, padding: 6 }}>
            <Pause size={16} color={c.onMedia} />
          </View>
        )}
      </Press>
      <Row style={{ justifyContent: 'space-around' }}>
        <Action icon={<Download size={22} color={c.text} />} label="Save" onPress={() => save('Saved video', real ? [real] : undefined)} />
        <Action icon={<Share2 size={22} color={c.text} />} label="Share" onPress={() => share()} />
        <Action icon={<RefreshCw size={22} color={c.text} />} label="Make a new version" onPress={() => router.replace(redoRoute as never)} />
      </Row>
      <ReportLink kind="video" />
      <TextLink label="Test: show the 'video didn't finish' screen" color={c.textMuted} onPress={() => router.push('/result/failed')} />
    </Screen>
  );
}
