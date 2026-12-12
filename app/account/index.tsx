import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell, Check, ChevronDown, ChevronUp, FileText, Headphones, LayoutGrid, Lock, LogOut, Monitor, Moon, RefreshCw, Shield, SlidersHorizontal, Sun, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { img, pro } from '@/constants/data';
import { useProfile } from '@/hooks/useProfile';
import { restorePurchases } from '@/lib/purchases';
import { Appearance, useStore } from '@/hooks/useStore';
import { font, light, proGradient, proGradientDir, space } from '@/constants/theme';
import { AppBar, Btn, ListRow, Press, Row, Screen, T, say } from '@/components/ui';

// 22 · Account and settings
export default function Account() {
  const { c, plan, planInfo, credits, appearance, setAppearance, setSignedIn, isLive } = useStore();
  const [open, setOpen] = useState(false);
  const me = useProfile();
  const lvPlan = isLive('credits') && !!planInfo;
  const planText = lvPlan ? (plan === 'free' ? 'Free plan' : `Replix ${planInfo?.planName ?? 'Pro'}`) : plan === 'trial' ? 'Pro trial · 5 days left' : plan === 'pro' ? 'Replix Pro' : 'Free plan';
  const planSub = lvPlan
    ? plan === 'free'
      ? 'Photos and ads, with the Replix logo'
      : `${planInfo?.creditsLimit ?? pro.credits} credits every month`
    : plan === 'trial' ? `Then ${pro.yearly}/year from 15 Dec` : plan === 'pro' ? `${pro.credits} credits every month` : 'Photos and ads, with the Replix logo';
  const modes: { key: Appearance; icon: any; label: string }[] = [
    { key: 'light', icon: Sun, label: 'Light' },
    { key: 'dark', icon: Moon, label: 'Dark' },
    { key: 'auto', icon: Monitor, label: 'Auto' },
  ];
  const ic = (I: any, color = c.textSoft) => <I size={22} color={color} strokeWidth={1.8} />;

  return (
    <Screen header={<AppBar title="Account" credits={false} />}>
      <Press onPress={() => router.push('/account/profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Image source={me.avatarUrl ? { uri: me.avatarUrl } : img.avatar} style={{ width: 60, height: 60, borderRadius: 30 }} />
        <View style={{ flex: 1 }}>
          <T v="h3">{me.name}</T>
          <T v="small" muted>
            {me.email}
          </T>
        </View>
      </Press>

      <LinearGradient colors={proGradient} {...proGradientDir} style={{ borderRadius: 18, padding: 20, gap: 18 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: c.proInk, fontFamily: font.head, fontSize: 22 }}>{planText}</Text>
            <Text style={{ color: c.proInk, opacity: 0.75, fontFamily: font.body, fontSize: 14 }}>{planSub}</Text>
          </View>
          <Row gap={6} style={{ backgroundColor: light.card, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Image source={img.coin} style={{ width: 18, height: 18 }} />
            <Text style={{ fontFamily: font.bodySemi, fontSize: 13, color: c.proInk }}>{credits} credits left</Text>
          </Row>
        </Row>
        <Row gap={10}>
          <Btn label="Get credits" variant="white" small style={{ flex: 1 }} onPress={() => router.push('/credits')} />
          <Btn label="Manage plan" variant="ink" small style={{ flex: 1 }} onPress={() => router.push('/account/plan')} />
        </Row>
      </LinearGradient>

      <View>
        {/* Appearance opens a small list right under the row (no popup). Pick one and it closes. */}
        <ListRow
          icon={ic(modes.find((m) => m.key === appearance)!.icon)}
          label="Appearance"
          chevron={false}
          right={
            <Row gap={4}>
              <T v="body" muted>
                {modes.find((m) => m.key === appearance)!.label}
              </T>
              {open ? <ChevronUp size={18} color={c.textMuted} /> : <ChevronDown size={18} color={c.textMuted} />}
            </Row>
          }
          onPress={() => setOpen(!open)}
        />
        {open ? (
          <View accessibilityRole="radiogroup" style={{ backgroundColor: c.card, borderRadius: 14, marginTop: space.sm, marginBottom: space.xs, overflow: 'hidden' }}>
            {modes.map((m, i) => {
              const on = appearance === m.key;
              return (
                <Press
                  key={m.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    setAppearance(m.key);
                    setOpen(false);
                  }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: 14, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: c.line }}>
                  {ic(m.icon, on ? c.text : c.textSoft)}
                  <View style={{ flex: 1 }}>
                    <T v="label">{m.label}</T>
                    {m.key === 'auto' ? (
                      <T v="small" muted>
                        Match your phone
                      </T>
                    ) : null}
                  </View>
                  {on ? <Check size={18} color={c.primaryDark} strokeWidth={2.5} /> : null}
                </Press>
              );
            })}
          </View>
        ) : null}
        <ListRow icon={ic(Bell)} label="Notifications" onPress={() => router.push('/account/notifications')} />
        <ListRow icon={ic(SlidersHorizontal)} label="Preferences" sub="Language and export quality" onPress={() => router.push('/account/preferences')} />
        <ListRow icon={ic(Lock)} label="Privacy settings" onPress={() => router.push('/account/privacy')} />
        <ListRow icon={ic(RefreshCw)} label={isLive('purchases') ? 'Refresh my plan' : 'Restore purchases'} onPress={() => restorePurchases(isLive('purchases'))} />
        <ListRow icon={ic(Headphones)} label="Help and feedback" onPress={() => router.push('/account/help')} />
        <ListRow icon={ic(Shield)} label="Privacy policy" onPress={() => router.push('/account/terms?page=privacy')} />
        <ListRow icon={ic(FileText)} label="Terms of use" onPress={() => router.push('/account/terms')} />
        <ListRow
          icon={ic(LogOut)}
          label="Log out"
          onPress={() =>
            say('Log out?', 'Your work stays saved to your account.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Log out',
                onPress: () => {
                  setSignedIn(false); // live: also ends the backend session (POST /auth/logout)
                  router.replace('/onboarding/welcome');
                },
              },
            ])
          }
        />
        <ListRow icon={ic(Trash2, c.danger)} label="Delete account" danger onPress={() => router.push('/account/delete')} />
      </View>
      {__DEV__ ? <ListRow icon={ic(LayoutGrid, c.textSoft)} label="All screens (review mode)" sub="Jump to any screen to review it" onPress={() => router.push('/screens')} /> : null}
    </Screen>
  );
}
