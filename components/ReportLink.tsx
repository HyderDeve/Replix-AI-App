import { Flag } from 'lucide-react-native';

import { live } from '@/lib/api/live';
import { NotReadyError } from '@/lib/api/types';
import { useStore } from '@/hooks/useStore';
import { Press, Row, say, T } from '@/components/ui';

const reasons = ['Sexual or nude', 'Violent or upsetting', 'Hateful', 'Real person, no consent', 'Something else'];

// "Report this result": on every generated photo, ad and video (App Store 1.2 / Play AI-generated content policy).
export function ReportLink({ itemId, kind }: { itemId?: string; kind: 'photo' | 'ad' | 'video' }) {
  const { c, isLive } = useStore();
  const send = async (reason: string) => {
    try {
      if (isLive('jobs')) await live.reports.create({ outputId: itemId ?? null, kind, reason });
      say('Thanks for telling us', "We'll review it within 24 hours. It's hidden from your library meanwhile.");
    } catch (e) {
      if (e instanceof NotReadyError) return say('Thanks for telling us', 'Reports are sent once the app is connected to the Replix server.');
      say("Couldn't send the report", e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel="Report this result"
      hitSlop={8}
      onPress={() => say('Report this result', 'What is wrong with it?', [...reasons.map((r) => ({ text: r, onPress: () => send(r) })), { text: 'Cancel', style: 'cancel' as const }])}
      style={{ alignSelf: 'center', paddingVertical: 6 }}>
      <Row gap={6}>
        <Flag size={14} color={c.textMuted} />
        <T v="small" muted>
          Report this result
        </T>
      </Row>
    </Press>
  );
}
