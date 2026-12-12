import { ChevronRight, CircleHelp, FileText, Info, Mail, MessageSquare, Shield, Star } from 'lucide-react-native';
import { router } from 'expo-router';
import { Linking, View } from 'react-native';

import { FAQ_URL, openPage, SUPPORT_EMAIL } from '@/constants/links';
import { useStore } from '@/hooks/useStore';
import { AppBar, Press, Row, Screen, T } from '@/components/ui';

type Item = { icon: any; label: string; onPress: () => void; dark?: boolean };

function HelpCard({ it }: { it: Item }) {
  const { c } = useStore();
  return (
    <Press onPress={it.onPress} style={{ flex: 1, height: 112, backgroundColor: c.card, borderRadius: 16, padding: 14, justifyContent: 'space-between' }}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
        <it.icon size={18} color={c.text} strokeWidth={1.8} />
      </View>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="label" style={{ flex: 1 }}>
          {it.label}
        </T>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: it.dark ? c.primaryDark : c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <ChevronRight size={16} color={it.dark ? c.onPrimary : c.text} strokeWidth={2.5} />
        </View>
      </Row>
    </Press>
  );
}

// 59 · Help and feedback (Figma 906:3575): three sections of two cards, with the Legal links the stores require.
export default function Help() {
  const { c, isLive } = useStore();
  const mail = (subject: string) => () => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`);
  const sections: { title: string; items: Item[] }[] = [
    {
      title: 'Get help',
      items: [
        { icon: CircleHelp, label: 'FAQs', onPress: () => (isLive('auth') ? router.push('/account/faq') : openPage(FAQ_URL)), dark: true },
        { icon: Mail, label: 'Contact us', onPress: () => Linking.openURL(`mailto:${SUPPORT_EMAIL}`) },
      ],
    },
    {
      title: 'Tell us',
      items: [
        { icon: MessageSquare, label: 'Send feedback', onPress: mail('Replix app feedback') },
        { icon: Star, label: 'Report a problem', onPress: mail('Problem in the Replix app') },
      ],
    },
    {
      title: 'Legal',
      items: [
        { icon: Shield, label: 'Privacy policy', onPress: () => router.push('/account/terms?page=privacy') },
        { icon: FileText, label: 'Terms of use', onPress: () => router.push('/account/terms') },
      ],
    },
  ];
  return (
    <Screen header={<AppBar title="Help and feedback" credits={false} />}>
      {sections.map((s) => (
        <View key={s.title} style={{ gap: 10 }}>
          <T v="bodyMed" muted>
            {s.title}
          </T>
          <Row gap={10}>
            {s.items.map((it) => (
              <HelpCard key={it.label} it={it} />
            ))}
          </Row>
        </View>
      ))}
      <Row gap={10} style={{ backgroundColor: c.card, borderRadius: 12, padding: 12 }}>
        <Info size={18} color={c.text} />
        <T v="small">We reply to emails within 1 working day.</T>
      </Row>
      <T v="small" muted center>
        Replix AI · version 1.0.0
      </T>
    </Screen>
  );
}
