import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { pro } from '@/constants/data';
import { openPage, PRIVACY_URL, TERMS_URL } from '@/constants/links';
import { usePlans } from '@/hooks/usePlans';
import { buyPlan, restorePurchases } from '@/lib/purchases';
import { PayFailed, Skeleton } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { font, proGradient, proGradientDir } from '@/constants/theme';
import { Btn, Press, say } from '@/components/ui';

// 12 · Paywall, measured from Figma 906:4735 (frame 485px = 402pt, so px / 1.206 = pt; photos scale with width).
// ✕ → 13. "Try for free" → store sheet → 14/15 create account (or Home if signed in).

// The 8 tilted photos: centre x/y, size and corner radius in Figma px.
const tiles = [
  { src: require('../../assets/img/misc/pw-7.jpg'), cx: 75, cy: 26, w: 149, h: 192, r: 12 },
  { src: require('../../assets/img/misc/pw-8.jpg'), cx: 238.5, cy: 93.6, w: 171, h: 220.5, r: 28 },
  { src: require('../../assets/img/misc/pw-5.jpg'), cx: 408.6, cy: 169.6, w: 169.4, h: 218.7, r: 28 },
  { src: require('../../assets/img/misc/pw-6.jpg'), cx: 35.8, cy: 223.8, w: 149, h: 192, r: 24.5 },
  { src: require('../../assets/img/misc/pw-3.jpg'), cx: 194, cy: 324.3, w: 175.3, h: 224, r: 29 },
  { src: require('../../assets/img/misc/pw-1.jpg'), cx: 369, cy: 409.4, w: 180, h: 230, r: 29.6 },
  { src: require('../../assets/img/misc/pw-2.jpg'), cx: 1.9, cy: 435.2, w: 149, h: 190, r: 15 },
  { src: require('../../assets/img/misc/pw-4.jpg'), cx: 149.4, cy: 560, w: 179.2, h: 229, r: 36.3 },
];

const ticks = ['Studio photoshoots in any scene', 'Ready-to-run ads for every platform', 'Product, concept and UGC video ads', 'Exports without the Replix logo'];

function Plan({ on, onPress, title, price, badge, week }: { on: boolean; onPress: () => void; title: string; price: string; badge?: string; week: string }) {
  const { c } = useStore();
  // On the Pro gradient (same in both modes) the text is navy; otherwise the normal text levels.
  const ink = on ? c.proInk : c.text;
  const soft = on ? c.proInk + 'B3' : c.textSoft;
  const inner = (
    <View style={{ height: 71, paddingHorizontal: 16.5, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={{ fontFamily: font.headBold, fontSize: 16.6, lineHeight: 21.5, color: ink }}>{title}</Text>
        <Text style={{ fontFamily: font.bodyMed, fontSize: 15, lineHeight: 19.5, letterSpacing: -0.3, color: soft }}>{price}</Text>
      </View>
      {/* Weekly cost: smaller than the billed price (Apple: the billed amount must be the clearest price). */}
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ fontFamily: font.bodySemi, fontSize: 13, color: soft }}>{week}</Text>
        <Text style={{ fontFamily: font.body, fontSize: 12, color: soft }}>per week</Text>
      </View>
    </View>
  );
  return (
    <Press onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ borderRadius: 11.6 }}>
      {on ? (
        <LinearGradient colors={proGradient} {...proGradientDir} style={{ borderRadius: 11.6, borderWidth: 1, borderColor: c.line }}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={{ borderRadius: 11.6, backgroundColor: c.card, borderWidth: 1, borderColor: 'transparent' }}>{inner}</View>
      )}
      {badge ? (
        <LinearGradient colors={proGradient} {...proGradientDir} style={{ position: 'absolute', right: 10, top: -9, borderWidth: 1, borderColor: c.card, borderRadius: 15, paddingHorizontal: 11.6, paddingVertical: 5.8 }}>
          <Text style={{ fontFamily: font.bodyMed, fontSize: 12, color: c.proInk }}>{badge}</Text>
        </LinearGradient>
      ) : null}
    </Press>
  );
}

export default function Paywall() {
  const { c, setPlan, signedIn, devView, setDevView, isLive } = useStore();
  const lv = isLive('purchases');
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const s = W / 485;
  // Short phones (iPhone SE): smaller photo mosaic so the plans and the button fit on the first screen.
  const m = H < 760 ? Math.min(s, (H - insets.top - insets.bottom) / 1250) : s;
  const mx = (W - 485 * m) / 2;
  const [yearly, setYearly] = useState(true);
  // Live: the paid plans come from the backend (GET /plans); the popular one is picked first.
  const plansQ = usePlans();
  const paid = (plansQ.data ?? []).filter((p) => p.slug !== 'free');
  const [slug, setSlug] = useState<string | null>(null);
  const chosen = paid.find((p) => p.slug === slug) ?? paid.find((p) => p.popular) ?? paid[0];
  const weekly = (cents: number) => `$${((cents * 12) / 52 / 100).toFixed(2)}`;

  const buy = () => {
    // Live: Stripe Checkout, opened by the backend. The plan belongs to the Replix account, so they
    // make the account first.
    if (lv) {
      if (!signedIn) {
        say('Make your account first', 'Your plan belongs to your Replix account, so it works on the website too.');
        router.push('/paywall/signup');
        return;
      }
      if (!chosen) return;
      buyPlan(chosen.slug as 'starter' | 'pro' | 'scale', ['Thank you', 'Your plan and credits are updated.'], () => router.replace('/(tabs)'));
      return;
    }
    const go = () => {
      setPlan(yearly ? 'trial' : 'pro');
      if (signedIn) router.replace('/(tabs)');
      else router.replace('/paywall/signup');
    };
    if (Platform.OS === 'web') return go();
    say(
      Platform.OS === 'ios' ? 'App Store' : 'Google Play',
      `Here the phone shows its own purchase sheet: ${yearly ? 'Replix Pro yearly, 7 days free, then ' + pro.yearly + '/year' : 'Replix Pro monthly, ' + pro.monthly + '/month'}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm (test)', onPress: go },
      ],
    );
  };
  const soft = c.textSoft;
  const link = (label: string, onPress: () => void) => (
    <Text onPress={onPress} suppressHighlighting style={{ textDecorationLine: 'underline' }}>
      {label}
    </Text>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Photo mosaic: tilted and slanted cards, fading into the page from 141px down to 505px. */}
        {/* No clipping edge (it showed as a thin line): the fade runs past 505px in solid page colour instead. */}
        <View style={{ height: 505 * m }}>
          {tiles.map((t, i) => (
            <Image
              key={i}
              source={t.src}
              contentFit="cover"
              style={{
                position: 'absolute',
                width: t.w * m,
                height: t.h * m,
                left: mx + (t.cx - t.w / 2) * m,
                top: (t.cy - t.h / 2) * m,
                borderRadius: t.r * m,
                transform: [{ rotate: '2deg' }, { skewX: '-8deg' }],
              }}
            />
          ))}
          <LinearGradient colors={[c.bg + '00', c.bg, c.bg]} locations={[0, 0.675, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 141 * m, height: 539 * m }} pointerEvents="none" />
        </View>

        <View style={{ marginTop: -63 * m, paddingHorizontal: 16.5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: font.head, fontSize: 26.5, lineHeight: 30.5, letterSpacing: -1.06, color: c.text }}>Try Replix Pro</Text>
            <View style={{ backgroundColor: c.card, borderRadius: 33, paddingHorizontal: 11.6, paddingVertical: 8.3 }}>
              <Text style={{ fontFamily: font.headBold, fontSize: 12, color: c.text }}>Make ads that sell</Text>
            </View>
          </View>
          <View style={{ marginTop: 13, gap: 6.6 }}>
            {ticks.map((t) => (
              <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 8.3 }}>
                <Check size={18} color={c.text} strokeWidth={2.6} />
                <Text style={{ fontFamily: font.tight, fontSize: 15, lineHeight: 19.5, color: soft }}>{t}</Text>
              </View>
            ))}
          </View>
          <View style={{ marginTop: 26.5, gap: 13 }}>
            {devView === 'loading' || (lv && plansQ.isLoading) ? (
              [0, 1].map((i) => <Skeleton key={i} h={71} r={11.6} />)
            ) : lv ? (
              paid.map((p) => (
                <Plan key={p.slug} on={p.slug === chosen?.slug} onPress={() => setSlug(p.slug)} title={p.name} price={`${p.price} / month · ${p.credits_per_month} credits`} badge={p.label ?? undefined} week={weekly(p.price_cents)} />
              ))
            ) : (
              <>
                <Plan on={!yearly} onPress={() => setYearly(false)} title="Monthly" price={`${pro.monthly} / month · ${pro.credits} credits`} week={pro.weekMonthly} />
                <Plan on={yearly} onPress={() => setYearly(true)} title="Yearly · 7 days free" price={`${pro.yearly} / year · ${pro.credits} credits a month`} badge={`Save ${pro.save}`} week={pro.weekYearly} />
              </>
            )}
            {devView === 'error' ? <PayFailed onRetry={() => setDevView('filled')} /> : lv && plansQ.isError ? <PayFailed onRetry={() => plansQ.refetch()} /> : null}
          </View>
          <Btn label={devView === 'loading' || (lv && plansQ.isLoading) ? 'Loading prices…' : lv ? (chosen ? `Subscribe to ${chosen.name}` : 'Subscribe') : yearly ? 'Try for free' : 'Subscribe'} disabled={devView === 'loading' || (lv && !chosen)} onPress={buy} style={{ marginTop: 26.5 }} />
          <Text style={{ marginTop: 19, fontFamily: font.bodyMed, fontSize: 15, lineHeight: 19.5, color: soft, textAlign: 'center' }}>
            {lv
              ? `${chosen ? `Replix ${chosen.name}, ${chosen.price} a month. ` : ''}Renews every month until you cancel. Payment is taken securely by Stripe. Cancel any time from Your plan → Manage billing. `
              : yearly
              ? `Replix Pro, yearly. Free for 7 days, then ${pro.yearly} a year. Renews every year until you cancel. Cancel at least 24 hours before the trial ends to avoid being charged. `
              : `Replix Pro, monthly. ${pro.monthly} a month. Renews every month until you cancel. `}
            {lv ? '' : `Payment is charged to your ${Platform.OS === 'android' ? 'Google Play' : 'Apple ID'} account. Cancel any time in ${Platform.OS === 'android' ? 'Google Play' : 'App Store'} subscriptions. `}
            {link('Terms of use', () => openPage(TERMS_URL))}
            {' · '}
            {link('Privacy policy', () => openPage(PRIVACY_URL))}
            {' · '}
            {link(lv ? 'Refresh my plan' : 'Restore purchases', () => restorePurchases(lv))}
          </Text>
        </View>
      </ScrollView>

      {/* Help pill (left) and close (right), as in Figma. */}
      <Pressable
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => router.push('/account/help')}
        style={{ position: 'absolute', top: insets.top + 6.5, left: 16.5, width: 51, height: 28, borderRadius: 24, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.tightMed, fontSize: 12.5, color: c.text, textDecorationLine: 'underline' }}>Help</Text>
      </Pressable>
      <Pressable
        accessibilityLabel="Close"
        hitSlop={6}
        onPress={() => router.push('/paywall/leave')}
        style={{ position: 'absolute', top: insets.top + 1, right: 16.5, width: 41, height: 41, borderRadius: 21, backgroundColor: c.scrimSoft, alignItems: 'center', justifyContent: 'center' }}>
        <X size={20} color={c.onMedia} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
}
