import { router, useLocalSearchParams } from 'expo-router';

import { img } from '@/constants/data';
import { MakingBody } from '@/components/making';
import { Screen } from '@/components/ui';

// 8 · Making it
export default function OnbMaking() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const isAd = kind === 'ad';
  return (
    <Screen scroll={false}>
      <MakingBody
        image={img.making}
        title={isAd ? 'Building your ad…' : 'Building your studio shot…'}
        sub="About 15 seconds"
        steps={['Cutting out the product', 'Reading shape, label and colour', isAd ? 'Writing your headline' : 'Lighting the scene', 'Final touches']}
        onDone={() => router.replace(`/onboarding/result?kind=${kind}`)}
      />
    </Screen>
  );
}
