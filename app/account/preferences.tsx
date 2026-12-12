import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';

import { PayFailed, Skeleton } from '@/components/states';
import { AppBar, Press, Row, Screen, T, say } from '@/components/ui';
import { useStore } from '@/hooks/useStore';
import { ApiError } from '@/lib/api/errors';
import { EXPORT_QUALITIES, type ExportQuality, LANGUAGES, getPreferences, setExportQuality, setLanguage } from '@/lib/api/preferences';

function Choice<V extends string>({ title, options, value, onPick }: { title: string; options: readonly { value: V; label: string }[]; value: V; onPick: (v: V) => void }) {
  const { c } = useStore();
  return (
    <View style={{ gap: 8 }}>
      <T v="bodyMed" muted>
        {title}
      </T>
      <View style={{ backgroundColor: c.card, borderRadius: 14, overflow: 'hidden' }}>
        {options.map((o, i) => (
          <Press key={o.value} accessibilityRole="radio" accessibilityState={{ selected: value === o.value }} onPress={() => onPick(o.value)} style={{ paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="label">{o.label}</T>
              {value === o.value ? <Check size={18} color={c.primaryDark} strokeWidth={2.5} /> : null}
            </Row>
          </Press>
        ))}
      </View>
    </View>
  );
}

// Language (PATCH /preferences/language) and export quality (PATCH /preferences/export-quality).
export default function Preferences() {
  const qc = useQueryClient();
  const { isLive, session } = useStore();
  const key = ['preferences', session?.userId];
  const q = useQuery({ queryKey: key, queryFn: getPreferences, enabled: isLive('auth') && !!session });
  const save = useMutation({
    mutationFn: async (change: { language?: string; quality?: ExportQuality }) => (change.language ? setLanguage(change.language) : setExportQuality(change.quality!)),
    onSuccess: (data) => qc.setQueryData(key, data),
    onError: (e) => say("Couldn't save", ApiError.from(e).userMessage),
  });
  return (
    <Screen header={<AppBar title="Preferences" credits={false} />}>
      {!isLive('auth') ? (
        <T soft>Sign in to the live backend to change preferences.</T>
      ) : q.isLoading ? (
        [0, 1].map((i) => <Skeleton key={i} h={150} r={16} />)
      ) : q.isError || !q.data ? (
        <PayFailed onRetry={() => q.refetch()} />
      ) : (
        <>
          <Choice title="Language" options={LANGUAGES} value={q.data.language} onPick={(language) => save.mutate({ language })} />
          <Choice title="Export quality" options={EXPORT_QUALITIES} value={q.data.export_quality} onPick={(quality) => save.mutate({ quality })} />
        </>
      )}
    </Screen>
  );
}
