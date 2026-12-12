import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { PayFailed, Skeleton } from '@/components/states';
import { AppBar, Btn, Press, Row, Screen, T } from '@/components/ui';
import { useStore } from '@/hooks/useStore';
import { aboutApi } from '@/lib/api';

// FAQs from the backend (GET /about/help, public), grouped by category.
export default function Faq() {
  const { c } = useStore();
  const q = useQuery({ queryKey: ['help'], queryFn: aboutApi.getHelp, staleTime: 60 * 60_000 });
  const [open, setOpen] = useState<string | null>(null);
  const categories = q.data ? [...new Set(q.data.faqs.map((f) => f.category))] : [];

  return (
    <Screen header={<AppBar title="FAQs" credits={false} />}>
      {q.isLoading ? (
        [0, 1, 2, 3].map((i) => <Skeleton key={i} h={60} r={14} />)
      ) : q.isError || !q.data ? (
        <PayFailed onRetry={() => q.refetch()} />
      ) : (
        <>
          {categories.map((cat) => (
            <View key={cat} style={{ gap: 8 }}>
              <T v="bodyMed" muted>
                {cat}
              </T>
              <View style={{ backgroundColor: c.card, borderRadius: 14, overflow: 'hidden' }}>
                {q.data.faqs
                  .filter((f) => f.category === cat)
                  .map((f, i) => {
                    const on = open === f.question;
                    return (
                      <Press key={f.question} accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : f.question)} style={{ padding: 16, gap: 8, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
                        <Row style={{ justifyContent: 'space-between', gap: 12 }}>
                          <T v="label" style={{ flex: 1 }}>
                            {f.question}
                          </T>
                          {on ? <ChevronUp size={18} color={c.textMuted} /> : <ChevronDown size={18} color={c.textMuted} />}
                        </Row>
                        {on ? <T soft>{f.answer}</T> : null}
                      </Press>
                    );
                  })}
              </View>
            </View>
          ))}
          <Btn label="Still stuck? Email us" variant="secondary" onPress={() => Linking.openURL(`mailto:${q.data.support_email}`)} />
        </>
      )}
    </Screen>
  );
}
