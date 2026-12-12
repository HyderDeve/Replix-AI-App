import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { live } from '@/lib/api/live';
import { ApiError } from '@/lib/api/errors';
import { resetAiConsent } from '@/lib/compliance/consent';
import { manageBilling } from '@/lib/purchases';

import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Card, Row, say, Screen, T, TextLink } from '@/components/ui';

// 61 · Delete account. Apple requires in-app deletion. One clear confirm, no "type DELETE" hurdle.
export default function Delete() {
  const { c, setSignedIn, isLive, plan } = useStore();
  const [busy, setBusy] = useState(false);
  // Live: DELETE /preferences/account removes the login and everything stored for it, then signs out.
  const remove = async () => {
    if (isLive('auth')) {
      setBusy(true);
      try {
        await live.account.remove();
      } catch (e) {
        setBusy(false);
        return say("Couldn't delete your account", `${ApiError.from(e).userMessage} Nothing was deleted. Try again, or email info@replixai.co.`);
      }
    }
    await resetAiConsent();
    setSignedIn(false);
    router.dismissAll();
    router.replace('/onboarding/welcome');
    say('Account deleted', 'Your account and everything in it has been deleted.');
  };
  return (
    <Screen
      header={<AppBar credits={false} />}
      footer={
        <>
          <Btn
            label={busy ? 'Deleting…' : 'Delete my account'}
            variant="danger"
            disabled={busy}
            onPress={remove}
          />
          <TextLink label="Cancel" onPress={() => router.back()} />
        </>
      }>
      <T v="h1">Delete your account?</T>
      <T soft>This can't be undone. We will delete:</T>
      <Card style={{ gap: 10 }}>
        {['Your photos, ads and videos', 'Every photo you uploaded', 'Your products, characters and brand kit', 'Any credits you have left', 'Your login and profile'].map((s) => (
          <Row key={s} gap={10}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.danger }} />
            <T>{s}</T>
          </Row>
        ))}
      </Card>
      {isLive('purchases') && plan !== 'free' ? (
        <Card style={{ gap: 10 }}>
          <T v="small" soft>
            Deleting your account doesn't always stop a paid plan. Cancel it on Stripe's billing page first to be sure you aren't charged again.
          </T>
          <Btn label="Open billing" variant="secondary" small onPress={manageBilling} />
        </Card>
      ) : null}
    </Screen>
  );
}
