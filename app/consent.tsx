import { router } from 'expo-router';
import { Cpu, ImageUp, ShieldCheck, Users } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';

import { answerAiConsent } from '@/lib/compliance/consent';
import { openPage, PRIVACY_URL } from '@/constants/links';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Card, Row, Screen, T, TextLink } from '@/components/ui';

// AI data consent, shown once before the first photo upload.
// Apple 5.1.2(i) asks apps to say which outside AI services get personal data and to ask first.
export default function Consent() {
  const { c } = useStore();
  const answered = useRef(false);
  const answer = (ok: boolean) => {
    answered.current = true;
    router.back();
    answerAiConsent(ok);
  };
  // Closed by swiping back without an answer = "not now".
  useEffect(
    () => () => {
      if (!answered.current) answerAiConsent(false);
    },
    [],
  );

  const points = [
    { icon: ImageUp, text: 'The photos you add (products, people, selfies) are uploaded to your Replix account.' },
    { icon: Cpu, text: 'To make your photos, ads and videos, they are sent to the AI services we use: Google Gemini and fal.ai. They only get what is needed for that result.' },
    { icon: ShieldCheck, text: 'Your uploads and results stay in your account until you delete them. Deleting your account deletes them all.' },
    { icon: Users, text: 'Only upload photos of people who have said yes to it.' },
  ];

  return (
    <Screen
      header={<AppBar credits={false} />}
      footer={
        <>
          <Btn label="I agree" onPress={() => answer(true)} />
          <TextLink label="Not now" onPress={() => answer(false)} />
        </>
      }>
      <T v="h1">Before you add a photo</T>
      <T soft>Replix uses AI to turn your photos into new images and videos. Here is what that means for your data.</T>
      <Card style={{ gap: 16 }}>
        {points.map((p) => (
          <Row key={p.text} gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
              <p.icon size={16} color={c.text} />
            </View>
            <T style={{ flex: 1 }}>{p.text}</T>
          </Row>
        ))}
      </Card>
      <Text style={{ fontFamily: font.bodyMed, fontSize: 14, color: c.textSoft, textAlign: 'center' }}>
        Read more in our{' '}
        <Text onPress={() => openPage(PRIVACY_URL)} style={{ textDecorationLine: 'underline', color: c.link }}>
          Privacy policy
        </Text>
      </Text>
    </Screen>
  );
}
