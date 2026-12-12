import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Platform, View } from 'react-native';

import { PayFailed, Skeleton } from '@/components/states';
import { AppBar, Btn, Card, ProBadge, Row, Screen, Segmented, T, TextLink, say } from '@/components/ui';
import { pro } from '@/constants/data';
import { usePlans } from '@/hooks/usePlans';
import { useStore } from '@/hooks/useStore';
import { buyPlan, manageBilling, restorePurchases } from '@/lib/purchases';

function Feature({ text }: { text: string }) {
  const { c } = useStore();
  return (
    <Row gap={8}>
      <Check size={16} color={c.success} strokeWidth={3} />
      <T v="small" soft>
        {text}
      </T>
    </Row>
  );
}

const renews = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : null);

// 29 · Manage plan. Live: the plans come from the backend (GET /plans), the current one from GET /plans/current,
// and changing or cancelling goes through Stripe (checkout for a new plan, the billing portal after that).
function MockPlan() {
  const { c, plan, setPlan } = useStore();
  const [period, setPeriod] = useState<'m' | 'y'>('y');
  const isPro = plan !== 'free';
  return (
    <Screen header={<AppBar title="Your plan" credits={false} />}>
      <Segmented
        options={[
          { key: 'm', label: 'Monthly' },
          { key: 'y', label: `Yearly · save ${pro.save}` },
        ]}
        value={period}
        onChange={setPeriod}
      />
      <Card style={{ gap: 10, borderWidth: isPro ? 2 : 0, borderColor: c.primaryDark }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={8}>
            <T v="h2">Pro</T>
            <ProBadge />
          </Row>
          {isPro ? (
            <T v="tiny" color={c.link}>
              YOUR PLAN
            </T>
          ) : null}
        </Row>
        <T soft>{period === 'y' ? `${pro.yearly} / year · ${pro.credits} credits a month` : `${pro.monthly} / month · ${pro.credits} credits`}</T>
        <Feature text={`${pro.credits} credits every month`} />
        <Feature text="Product video, Concept and UGC ads" />
        <Feature text="No Replix logo on exports" />
        {!isPro ? <Btn label="Upgrade to Pro" onPress={() => router.push('/paywall')} style={{ marginTop: 6 }} /> : null}
      </Card>
      <Card style={{ gap: 10, borderWidth: !isPro ? 2 : 0, borderColor: c.primaryDark }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="h2">Free</T>
          {!isPro ? (
            <T v="tiny" color={c.link}>
              YOUR PLAN
            </T>
          ) : null}
        </Row>
        <T soft>$0 · 10 credits to start</T>
        <Feature text="Photos and ads" />
        <Feature text="Replix logo on exports" />
        <Feature text="Buy credit packs any time" />
        {isPro ? (
          <Btn
            label="Switch to Free"
            variant="secondary"
            small
            style={{ marginTop: 6 }}
            onPress={() =>
              say('Switch to Free?', `You keep Pro until the end of this period. Cancelling happens in your ${Platform.OS === 'android' ? 'Google Play' : 'App Store'} subscriptions.`, [
                { text: 'Not now', style: 'cancel' },
                { text: 'Open subscriptions', onPress: () => (Platform.OS === 'web' ? setPlan('free') : Linking.openURL('https://apps.apple.com/account/subscriptions')) },
              ])
            }
          />
        ) : null}
      </Card>
      <T v="small" muted center>
        Billed through {Platform.OS === 'android' ? 'Google Play' : 'the App Store'}. Change or cancel anytime.
      </T>
      <TextLink label="Restore purchases" onPress={() => restorePurchases(false)} />
      <View style={{ height: 10 }} />
      <TextLink
        label="Test: pretend the trial ended (Free plan)"
        color={c.textMuted}
        onPress={() => {
          setPlan('free');
          router.replace('/(tabs)');
        }}
      />
    </Screen>
  );
}

function LivePlan() {
  const { c, planInfo } = useStore();
  const plansQ = usePlans();
  const slug = planInfo?.planSlug ?? 'free';
  const isPaid = slug !== 'free';
  const paid = (plansQ.data ?? []).filter((p) => p.slug !== 'free');
  const free = (plansQ.data ?? []).find((p) => p.slug === 'free');
  const until = renews(planInfo?.periodEnd);
  return (
    <Screen header={<AppBar title="Your plan" credits={false} />}>
      {plansQ.isLoading ? (
        [0, 1, 2].map((i) => <Skeleton key={i} h={150} r={16} />)
      ) : plansQ.isError ? (
        <PayFailed onRetry={() => plansQ.refetch()} />
      ) : (
        <>
          {paid.map((p) => {
            const mine = p.slug === slug;
            return (
              <Card key={p.slug} style={{ gap: 10, borderWidth: mine ? 2 : 0, borderColor: c.primaryDark }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row gap={8}>
                    <T v="h2">{p.name}</T>
                    {p.label ? <ProBadge label={p.label} /> : null}
                  </Row>
                  {mine ? (
                    <T v="tiny" color={c.link}>
                      YOUR PLAN
                    </T>
                  ) : null}
                </Row>
                <T soft>{`${p.price} / month · ${p.credits_per_month} credits`}</T>
                {p.features.map((f) => (
                  <Feature key={f} text={f} />
                ))}
                {mine && until ? <T v="small" muted>{`Renews on ${until}.`}</T> : null}
                {!mine ? (
                  <Btn
                    label={isPaid ? `Switch to ${p.name}` : `Upgrade to ${p.name}`}
                    variant={p.popular ? 'primary' : 'secondary'}
                    small
                    style={{ marginTop: 6 }}
                    onPress={() => (isPaid ? manageBilling() : buyPlan(p.slug as 'starter' | 'pro' | 'scale', ['Thank you', 'Your plan and credits are updated.']))}
                  />
                ) : null}
              </Card>
            );
          })}
          <Card style={{ gap: 10, borderWidth: !isPaid ? 2 : 0, borderColor: c.primaryDark }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="h2">{free?.name ?? 'Free'}</T>
              {!isPaid ? (
                <T v="tiny" color={c.link}>
                  YOUR PLAN
                </T>
              ) : null}
            </Row>
            <T soft>{free ? `${free.price} · ${free.credits_per_month} credits to start` : '$0 · credits to start'}</T>
            {(free?.features ?? ['Photos and ads', 'Replix logo on exports']).map((f) => (
              <Feature key={f} text={f} />
            ))}
            {isPaid ? (
              <Btn
                label="Cancel my plan"
                variant="secondary"
                small
                style={{ marginTop: 6 }}
                onPress={() =>
                  say('Cancel your plan?', 'You keep it until the end of this period. Cancelling is done on Stripe’s billing page.', [
                    { text: 'Not now', style: 'cancel' },
                    { text: 'Open billing', onPress: manageBilling },
                  ])
                }
              />
            ) : null}
          </Card>
        </>
      )}
      <T v="small" muted center>
        Billed by Stripe. Change or cancel anytime.
      </T>
      {isPaid ? <TextLink label="Manage billing" onPress={manageBilling} /> : null}
      <TextLink label="Refresh my plan" onPress={() => restorePurchases(true)} />
    </Screen>
  );
}

export default function Plan() {
  const { isLive } = useStore();
  return isLive('purchases') ? <LivePlan /> : <MockPlan />;
}
