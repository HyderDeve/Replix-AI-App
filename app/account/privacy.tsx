import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Switch, View } from 'react-native';

import { PayFailed, Skeleton } from '@/components/states';
import { AppBar, Row, Screen, T, say } from '@/components/ui';
import { useStore } from '@/hooks/useStore';
import { ApiError } from '@/lib/api/errors';
import { getPreferences, type PrivacyChanges, setPrivacy } from '@/lib/api/preferences';

const ROWS: { key: keyof PrivacyChanges; title: string; sub: string }[] = [
  { key: 'share_usage_data', title: 'Share usage data', sub: 'Helps us improve Replix. Never your photos.' },
  { key: 'private_library', title: 'Private library', sub: 'Only you can see what you make.' },
  { key: 'app_lock_enabled', title: 'App lock', sub: 'Ask for Face ID or your passcode when opening the app.' },
];

// PATCH /preferences/privacy
export default function PrivacySettings() {
  const qc = useQueryClient();
  const { c, isLive, session } = useStore();
  const key = ['preferences', session?.userId];
  const q = useQuery({ queryKey: key, queryFn: getPreferences, enabled: isLive('auth') && !!session });
  const save = useMutation({
    mutationFn: setPrivacy,
    onSuccess: (data) => qc.setQueryData(key, data),
    onError: (e) => say("Couldn't save", ApiError.from(e).userMessage),
  });
  return (
    <Screen header={<AppBar title="Privacy settings" credits={false} />}>
      {!isLive('auth') ? (
        <T soft>Sign in to the live backend to change privacy settings.</T>
      ) : q.isLoading ? (
        [0, 1, 2].map((i) => <Skeleton key={i} h={70} r={16} />)
      ) : q.isError || !q.data ? (
        <PayFailed onRetry={() => q.refetch()} />
      ) : (
        <View style={{ backgroundColor: c.card, borderRadius: 14, overflow: 'hidden' }}>
          {ROWS.map((r, i) => (
            <Row key={r.key} style={{ justifyContent: 'space-between', padding: 16, gap: 12, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
              <View style={{ flex: 1 }}>
                <T v="label">{r.title}</T>
                <T v="small" muted>
                  {r.sub}
                </T>
              </View>
              <Switch value={q.data[r.key]} onValueChange={(v) => save.mutate({ [r.key]: v })} trackColor={{ true: c.primaryDark }} />
            </Row>
          ))}
        </View>
      )}
    </Screen>
  );
}
