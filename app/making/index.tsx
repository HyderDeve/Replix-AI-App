import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { queryClient } from '@/lib/api/query';
import { useLiveJobs } from '@/hooks/useJob';

import { img } from '@/constants/data';
import { MakingBody } from '@/components/making';
import { ErrorState } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Screen } from '@/components/ui';

// 45 · Making your photos / ads and 27 · Making your video. "Keep browsing" goes Home; we notify when ready.
export default function Making() {
  const { c, job, setJob, addToLibrary, product, devView, setDevView } = useStore();
  // Live mode: follow the server's job instead of the sample timer.
  const { job: real } = useLiveJobs(job?.jobIds ?? (job?.jobId ? [job.jobId] : undefined));
  const tool = job?.tool ?? 'photoshoot';
  const video = tool === 'video' || tool === 'concept' || tool === 'ugc';
  const isAd = tool === 'ad';
  const label = job?.label ?? 'Photoshoot';
  // Concept ads come through here twice: first to draw the stills (then you check them), then for the video.
  const stills = tool === 'concept' && job?.phase === 'stills';

  const finish = (outputs?: NonNullable<typeof job>['outputs']) => {
    if (stills) {
      router.replace('/create/concept-story');
      return;
    }
    const id = 'n' + Date.now();
    const first = outputs?.[0]?.image;
    addToLibrary([
      {
        id,
        kind: video ? 'video' : isAd ? 'ad' : 'photo',
        title: `${label}${job?.detail ? ' · ' + job.detail : ''}`,
        image: first ? { uri: first } : video ? img.recent2 : isAd ? img.adResult : img.firstResult,
        date: 'Today',
        product: product.name,
        files: outputs?.map((o) => (video ? o.video : o.image) ?? '').filter(Boolean),
      },
    ]);
    if (job && outputs) setJob({ ...job, outputs });
    // Live: the Library reloads from the server, which now has this result.
    if (outputs) queryClient.invalidateQueries({ queryKey: ['library'] });
    router.replace(video ? '/result/video' : isAd ? '/result/ad' : '/result/photos');
  };

  // Live: done → results; waiting at "Check your scenes" → that screen; failed → the error state below.
  const realStatus = real?.status;
  const waiting = !!real?.review;
  useEffect(() => {
    if (!real) return;
    if (waiting && stills) router.replace('/create/concept-story');
    else if (realStatus === 'done') finish(real.outputs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [realStatus, waiting]);

  const steps = stills
    ? ['Writing the story', 'Drawing each scene', 'Checking every scene']
    : video
    ? tool === 'video'
      ? ['Reading your product', 'Planning the motion', 'Rendering', 'Final cut']
      : tool === 'ugc'
        ? ['Writing what they say', 'Filming the creator', 'Voice and sound', 'Final cut']
        : ['Animating your scenes', 'Voice and music', 'End card', 'Final cut']
    : isAd
      ? ['Cutting out your product', 'Placing your words', 'Making all sizes', 'Final touches']
      : ['Cutting out your product', 'Building the studio scene', 'Lighting and shadows', 'Final touches'];

  if (real?.status === 'failed')
    return (
      <Screen header={<AppBar title={label} close onBack={() => router.replace('/(tabs)')} credits={false} />}>
        <View style={{ backgroundColor: c.card, borderRadius: 20, marginTop: 20 }}>
          <ErrorState kind="failed" credits={real.refunded ? job?.credits ?? 0 : 0} onRetry={() => router.back()} />
        </View>
      </Screen>
    );

  if (devView === 'error')
    return (
      <Screen header={<AppBar title={label} close onBack={() => router.replace('/(tabs)')} credits={false} />}>
        <View style={{ backgroundColor: c.card, borderRadius: 20, marginTop: 20 }}>
          <ErrorState kind="failed" credits={job?.credits ?? 6} onRetry={() => setDevView('filled')} />
        </View>
      </Screen>
    );

  return (
    <Screen
      header={<AppBar title={label} back={false} credits={false} />}
      footer={stills ? undefined : <Btn label={video ? 'Keep browsing (we’ll notify you)' : 'Keep browsing'} variant="secondary" onPress={() => router.replace('/(tabs)')} />}>
      <MakingBody
        image={img.making}
        title={stills ? 'Drawing your scenes' : video ? 'Making your video' : isAd ? 'Making your ad' : 'Making your photos'}
        sub={stills ? 'About a minute. Next you check every scene before anything is turned into video.' : video ? 'Usually 3 to 5 minutes. We’ll send a notification when it’s ready. (Test build: a few seconds.)' : 'About 20 seconds. You can leave this screen.'}
        steps={steps}
        ms={stills ? 5000 : video ? 7000 : 4500}
        onDone={job?.jobId ? undefined : () => finish()}
        progress={job?.jobId ? (real?.progress ?? 0) : undefined}
      />
    </Screen>
  );
}
