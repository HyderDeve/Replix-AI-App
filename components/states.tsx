import { router } from 'expo-router';
import { Coins, CreditCard, RefreshCw, TriangleAlert, WifiOff } from 'lucide-react-native';
import React from 'react';
import { Animated, Platform, Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { areas } from '@/lib/api/types';
import { DevCredits, DevView, LOW_CREDITS, useStore } from '@/hooks/useStore';
import { font, pad } from '@/constants/theme';
import { AppBar, Btn, Screen, T } from '@/components/ui';

// ---------- Loading: grey blocks that gently pulse (no spinners) ----------

function usePulse() {
  const [v] = React.useState(() => new Animated.Value(0.5));
  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return v;
}

export function Skeleton({ w = '100%', h = 16, r = 8, style }: { w?: number | `${number}%`; h?: number; r?: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  const o = usePulse();
  return <Animated.View accessibilityLabel="Loading" style={[{ width: w, height: h, borderRadius: r, backgroundColor: c.line, opacity: o }, style]} />;
}

// A grid of tiles, e.g. library or results.
export function SkelGrid({ cols = 2, n = 4, h = 180, gap = 10, labels }: { cols?: number; n?: number; h?: number; gap?: number; labels?: boolean }) {
  const w = `${(100 - ((cols - 1) * gap) / 3.6) / cols}%` as `${number}%`;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {Array.from({ length: n }).map((_, i) => (
        <View key={i} style={{ width: w, gap: 6 }}>
          <Skeleton h={h} r={12} />
          {labels ? <Skeleton w="70%" h={12} /> : null}
        </View>
      ))}
    </View>
  );
}

// A list of rows with a square picture on the left, e.g. products.
export function SkelList({ n = 4, pic = 56 }: { n?: number; pic?: number }) {
  const { c } = useStore();
  return (
    <View style={{ gap: 10 }}>
      {Array.from({ length: n }).map((_, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.card, borderRadius: 16, padding: 10 }}>
          <Skeleton w={pic} h={pic} r={12} />
          <View style={{ flex: 1, gap: 8 }}>
            <Skeleton w="60%" h={14} />
            <Skeleton w="35%" h={11} />
          </View>
        </View>
      ))}
    </View>
  );
}

// A row of cards that scrolls sideways, e.g. "Recent work".
export function SkelStrip({ n = 3, w = 140, h = 168 }: { n?: number; w?: number; h?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: pad, overflow: 'hidden' }}>
      {Array.from({ length: n }).map((_, i) => (
        <Skeleton key={i} w={w} h={h} r={12} />
      ))}
    </View>
  );
}

// ---------- Empty ----------

export function EmptyState({ icon: Icon, title, text, action, onPress, compact }: { icon: any; title: string; text: string; action?: string; onPress?: () => void; compact?: boolean }) {
  const { c } = useStore();
  return (
    <View style={{ alignItems: 'center', gap: 10, paddingVertical: compact ? 18 : 40, paddingHorizontal: 12 }}>
      <View style={{ width: compact ? 56 : 76, height: compact ? 56 : 76, borderRadius: 40, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
        <Icon size={compact ? 24 : 32} color={c.text} />
      </View>
      <T v="h3" center>
        {title}
      </T>
      <T soft center style={{ maxWidth: 300 }}>
        {text}
      </T>
      {action && onPress ? (
        <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
          <Btn label={action} onPress={onPress} small={compact} />
        </View>
      ) : null}
    </View>
  );
}

// ---------- Error ----------

export type ErrorKind = 'failed' | 'offline' | 'payment';

const errorCopy: Record<ErrorKind, { icon: any; title: string; text: string; retry: string }> = {
  failed: { icon: TriangleAlert, title: "It didn't finish", text: "Something went wrong while making it. It's not your fault, and your choices are saved.", retry: 'Try again' },
  offline: { icon: WifiOff, title: 'No internet', text: 'Check your Wi-Fi or mobile data, then try again.', retry: 'Try again' },
  payment: { icon: CreditCard, title: "Payment didn't go through", text: 'You were not charged. Check your card in the App Store, or try again.', retry: 'Try again' },
};

export function ErrorState({ kind, credits, onRetry, compact, help = true }: { kind: ErrorKind; credits?: number; onRetry?: () => void; compact?: boolean; help?: boolean }) {
  const { c } = useStore();
  const e = errorCopy[kind];
  const Icon = e.icon;
  return (
    <View accessibilityRole="alert" style={{ alignItems: 'center', gap: 10, paddingVertical: compact ? 18 : 36, paddingHorizontal: 12 }}>
      <View style={{ width: compact ? 56 : 76, height: compact ? 56 : 76, borderRadius: 40, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
        <Icon size={compact ? 24 : 32} color={c.danger} />
      </View>
      <T v="h3" center>
        {e.title}
      </T>
      <T soft center style={{ maxWidth: 300 }}>
        {e.text}
      </T>
      {credits ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginTop: 2 }}>
          <Coins size={18} color={c.success} />
          <T v="bodyMed">{credits} credits are back in your account</T>
        </View>
      ) : null}
      {onRetry ? (
        <View style={{ alignSelf: 'stretch', marginTop: 8, gap: 4 }}>
          <Btn label={e.retry} icon={<RefreshCw size={18} color={c.onPrimary} />} onPress={onRetry} small={compact} />
          {help ? <Btn label="Contact support" variant="ghost" small onPress={() => router.push('/account/help')} /> : null}
        </View>
      ) : null}
    </View>
  );
}

// ---------- Low / out of credits ----------

// Shows only when credits are low. Free and trial users go to the paywall, Pro users to credit packs.
export function CreditsNotice({ style }: { style?: StyleProp<ViewStyle> }) {
  const { c, credits, plan } = useStore();
  if (credits >= LOW_CREDITS) return null;
  const out = credits <= 0;
  const go = () => router.push(plan === 'pro' ? '/credits' : '/paywall');
  return (
    <Pressable
      accessibilityRole="button"
      onPress={go}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 14, backgroundColor: out ? c.dangerSoft : c.warnSoft }, style]}>
      <Coins size={22} color={out ? c.danger : c.warn} />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="label">{out ? "You're out of credits" : `Only ${credits} credits left`}</T>
        <T v="small" soft>
          {plan === 'pro' ? 'Top up with a credit pack. They never expire.' : 'Go Pro for 100 credits every month.'}
        </T>
      </View>
      <View style={{ backgroundColor: c.text, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7 }}>
        <Text style={{ fontFamily: font.bodySemi, fontSize: 13, color: c.bg }}>{plan === 'pro' ? 'Get credits' : 'Get Pro'}</Text>
      </View>
    </Pressable>
  );
}

// ---------- Dev switch (browser / dev builds only) ----------

const views: DevView[] = ['filled', 'empty', 'loading', 'error'];
const creditOpts: DevCredits[] = ['normal', 'low', 'out'];
const hidden = Platform.OS === 'web' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('hidedev');

export function DevToggle() {
  const { c, devView, setDevView, devCredits, setDevCredits, apiMode, setApiMode, session } = useStore();
  const liveCount = areas.filter((a) => apiMode[a] === 'live').length;
  const insets = useSafeAreaInsets();
  const [open, setOpen] = React.useState(false);
  if (!__DEV__ || hidden) return null;
  const pill = (label: string, on: boolean, onPress: () => void) => (
    <Pressable key={label} hitSlop={5} onPress={onPress} style={{ paddingHorizontal: 10, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: on ? c.onInverse : 'transparent', borderWidth: 1, borderColor: c.onInverse + '40' }}>
      <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: on ? c.inverse : c.onInverse }}>{label}</Text>
    </Pressable>
  );
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 6, bottom: Math.max(insets.bottom - 22, 0) + 2 }}>
      {open ? (
        <View style={{ backgroundColor: c.inverse, borderRadius: 16, padding: 10, gap: 8 }}>
          <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.onInverse, opacity: 0.6 }}>SCREEN STATE</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>{views.map((v) => pill(v, devView === v, () => setDevView(v)))}</View>
          <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.onInverse, opacity: 0.6 }}>CREDITS</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>{creditOpts.map((v) => pill(v, devCredits === v, () => setDevCredits(v)))}</View>
          <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.onInverse, opacity: 0.6 }}>BACKEND · tap to switch mock / live</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, maxWidth: 320 }}>
            {areas.map((a) => pill(`${a} · ${apiMode[a]}`, apiMode[a] === 'live', () => setApiMode(a, apiMode[a] === 'live' ? 'mock' : 'live')))}
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {pill('all mock', false, () => areas.forEach((a) => setApiMode(a, 'mock')))}
            {pill('all live', false, () => areas.forEach((a) => setApiMode(a, 'live')))}
          </View>
          <Text style={{ fontFamily: font.body, fontSize: 12, color: c.onInverse, opacity: 0.6 }}>
            {apiMode.auth === 'live' ? (session ? `Signed in: ${session.email ?? session.userId.slice(0, 8)}` : 'Not signed in (live needs sign-in, except templates)') : 'Sign-in is mock'}
          </Text>
          {pill('close', false, () => setOpen(false))}
        </View>
      ) : (
        <Pressable accessibilityLabel="Dev state switch" hitSlop={10} onPress={() => setOpen(true)} style={{ backgroundColor: c.inverse, opacity: 0.88, borderRadius: 14, paddingHorizontal: 8, height: 20, justifyContent: 'center' }}>
          <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.onInverse }}>
            DEV · {devView}
            {devCredits !== 'normal' ? ` · ${devCredits}` : ''}
            {liveCount ? ` · ${liveCount} live` : ''}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

// ---------- Generated results (photos, ads, videos) ----------

// Full-screen loading or error for a result. Returns null when the screen should show its normal content.
export function ResultStates({ title, video, what }: { title: string; video?: boolean; what?: string }) {
  const { c, devView, setDevView, job } = useStore();
  if (devView !== 'loading' && devView !== 'error') return null;
  return (
    <Screen header={<AppBar title={title} close onBack={() => router.replace('/(tabs)')} credits={false} />}>
      {devView === 'loading' ? (
        <View style={{ gap: 14 }}>
          <Skeleton h={video ? 520 : 440} r={18} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} w={64} h={80} r={10} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 6 }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <Skeleton w={52} h={52} r={26} />
                <Skeleton w={44} h={10} />
              </View>
            ))}
          </View>
          <T v="small" muted center>
            Getting your {what ?? (video ? 'video' : 'photos')} ready…
          </T>
        </View>
      ) : (
        <View style={{ backgroundColor: c.card, borderRadius: 20, marginTop: 20 }}>
          <ErrorState kind="failed" credits={job?.credits ?? (video ? 11 : 6)} onRetry={() => setDevView('filled')} />
        </View>
      )}
    </Screen>
  );
}

// ---------- Payment failed (paywall, credit packs) ----------

export function PayFailed({ onRetry }: { onRetry: () => void }) {
  const { c } = useStore();
  return (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.dangerSoft, borderRadius: 14, padding: 14 }}>
      <CreditCard size={22} color={c.danger} />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="label">Payment didn't go through</T>
        <T v="small" soft>
          You were not charged. Check your card in the App Store, then try again.
        </T>
      </View>
      <Pressable accessibilityRole="button" hitSlop={8} onPress={onRetry} style={{ backgroundColor: c.text, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7 }}>
        <Text style={{ fontFamily: font.bodySemi, fontSize: 13, color: c.bg }}>Try again</Text>
      </Pressable>
    </View>
  );
}
