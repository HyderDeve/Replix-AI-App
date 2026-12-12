import { router } from 'expo-router';
import { CircleAlert, Coins } from 'lucide-react-native';
import { View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Row, Screen, T } from '@/components/ui';

// 44 · Video didn't finish. Credits go back automatically.
export default function Failed() {
  const { c, job } = useStore();
  const back = job?.credits ?? 18;
  const label = job?.label ?? 'Concept ad';
  const retry = job?.tool === 'ugc' ? '/create/ugc' : job?.tool === 'concept' ? '/create/concept-story' : '/create/video';
  return (
    <Screen
      header={<AppBar title={label} close onBack={() => router.replace('/(tabs)')} />}
      footer={
        <>
          <Btn label="Try again" onPress={() => router.replace(retry as never)} />
          <Btn label="Contact support" variant="ghost" small onPress={() => router.push('/account/help')} />
        </>
      }>
      <View style={{ alignItems: 'center', gap: 16, marginTop: 40 }}>
        <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
          <CircleAlert size={42} color={c.danger} />
        </View>
        <T v="h1" center>
          Your video didn't finish
        </T>
        <T soft center>
          Something went wrong while filming. It's not your fault, and your choices are saved.
        </T>
        <Row gap={8} style={{ backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 }}>
          <Coins size={18} color={c.success} />
          <T v="bodyMed">{back} credits are back in your account</T>
        </Row>
      </View>
    </Screen>
  );
}
