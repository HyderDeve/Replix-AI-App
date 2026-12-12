import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell, Check, Crown, LockOpen } from 'lucide-react-native';
import { View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Card, Row, Screen, T } from '@/components/ui';

// 11 · Trial reminder (Figma 906:4675) → 12 paywall.
// Timeline card; "No payment due now" sits right above the button.
export default function Reminder() {
  const { c } = useStore();
  const items = [
    { icon: LockOpen, when: 'Today', text: 'Get full access to all Replix AI ad & photo tools' },
    { icon: Bell, when: 'Day 5', text: 'Get a reminder before your free trial ends' },
    { icon: Crown, when: 'Day 7', text: 'Your plan starts. Cancel anytime before.' },
  ];
  const ROW = 96;
  return (
    <Screen
      header={<AppBar credits={false} />}
      footer={
        <View style={{ gap: 12 }}>
          <Row gap={6} style={{ justifyContent: 'center' }}>
            <Check size={16} color={c.success} strokeWidth={3} />
            <T v="bodyMed" soft>
              No payment due now
            </T>
          </Row>
          <Btn label="Continue for free" onPress={() => router.push('/paywall')} />
        </View>
      }>
      <T v="h1" style={{ marginTop: 8 }}>
        We'll remind you before your free trial ends
      </T>
      <Card style={{ flexDirection: 'row', gap: 16, paddingVertical: 18 }}>
        {/* Progress pill: dark for today, lighter for day 5, empty for day 7. */}
        <View style={{ width: 40, height: ROW * 3 - 20, borderRadius: 20, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }}>
          <LinearGradient colors={[c.primaryDark, c.primary, c.line]} locations={[0, 0.45, 1]} style={{ height: ROW * 2 - 10 }} />
        </View>
        <View style={{ flex: 1, position: 'absolute', left: 18, top: 18 }}>
          {items.map((it, i) => (
            <View key={it.when} style={{ height: ROW, width: 40, alignItems: 'center', paddingTop: 12 }}>
              <it.icon size={20} color={i < 2 ? c.onPrimary : c.textMuted} />
            </View>
          ))}
        </View>
        <View style={{ flex: 1 }}>
          {items.map((it) => (
            <View key={it.when} style={{ height: ROW, gap: 4, paddingTop: 8 }}>
              <T v="h3">{it.when}</T>
              <T soft>{it.text}</T>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
