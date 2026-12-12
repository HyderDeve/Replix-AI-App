import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { PayFailed, Skeleton } from '@/components/states';
import { AppBar, Btn, Card, Screen, T } from '@/components/ui';
import { openPage, PRIVACY_URL, TERMS_URL } from '@/constants/links';
import { useStore } from '@/hooks/useStore';
import { aboutApi } from '@/lib/api';

// Terms of use (GET /about/terms, public) shown inside the app. The privacy policy is the website page.
export default function Terms() {
  const { isLive } = useStore();
  const { page } = useLocalSearchParams<{ page?: string }>();
  const privacy = page === 'privacy';
  const q = useQuery({ queryKey: ['terms'], queryFn: aboutApi.getTerms, enabled: !privacy && isLive('auth'), staleTime: 60 * 60_000 });

  if (privacy || !isLive('auth'))
    return (
      <Screen header={<AppBar title={privacy ? 'Privacy policy' : 'Terms of use'} credits={false} />}>
        <T soft>{privacy ? 'Our privacy policy is on the Replix website.' : 'Our terms of use are on the Replix website.'}</T>
        <Btn label="Open it" onPress={() => openPage(privacy ? PRIVACY_URL : TERMS_URL)} />
      </Screen>
    );

  return (
    <Screen header={<AppBar title="Terms of use" credits={false} />}>
      {q.isLoading ? (
        [0, 1, 2].map((i) => <Skeleton key={i} h={110} r={16} />)
      ) : q.isError || !q.data ? (
        <PayFailed onRetry={() => q.refetch()} />
      ) : (
        <>
          <T v="small" muted>{`Last updated ${q.data.last_updated}`}</T>
          {q.data.sections.map((s) => (
            <Card key={s.title} style={{ gap: 6 }}>
              <T v="h3">{s.title}</T>
              <T soft>{s.body}</T>
            </Card>
          ))}
          <View style={{ height: 4 }} />
          <T v="small" muted center>{`Questions: ${q.data.contact_email}`}</T>
        </>
      )}
    </Screen>
  );
}
