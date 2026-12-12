import { router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { Image } from 'expo-image';
import { Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { Btn, Logo } from '@/components/ui';

export function AppleIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.75 2.28-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.65zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.96 2.78 1.02.08 2.05-.52 2.68-1.26z"
      />
    </Svg>
  );
}

export function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <Path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94l3.66-2.84z" />
      <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </Svg>
  );
}

// The Replix backend signs people in with email and password (POST /auth/login, /auth/signup).
// Apple and Google buttons are only shown in review mode (sample sign-in), where they go straight in.
// Apple's rule: if you offer Google sign-in on iPhone you must also offer Sign in with Apple.
export function SignInButtons({ after, figma, mode = 'signup' }: { after: string; figma?: boolean; mode?: 'signup' | 'login' }) {
  const { c, setSignedIn, isLive } = useStore();
  const social = () => {
    setSignedIn(true);
    router.dismissAll();
    router.replace(after as never);
  };
  const live = isLive('auth');
  const size = figma ? { height: 50 } : undefined;
  const label = figma ? { fontFamily: font.headReg, fontSize: 17, letterSpacing: 0, marginLeft: 6 } : undefined; // icon gap 17px = 14pt
  const soft = size;
  const dark = size;
  return (
    <>
      {!live && Platform.OS !== 'android' ? (
        <Btn label="Continue with Apple" variant="dark" style={dark} textStyle={label} icon={<AppleIcon color={c.onInverse} />} onPress={social} />
      ) : null}
      {!live ? <Btn label="Continue with Google" variant="secondary" style={soft} textStyle={label} icon={<GoogleIcon />} onPress={social} /> : null}
      <Btn
        label={live ? (mode === 'login' ? 'Log in with email' : 'Sign up with email') : 'Continue with Email'}
        variant={live ? 'dark' : 'secondary'}
        style={soft}
        textStyle={label}
        icon={<Mail size={20} color={live ? c.onInverse : c.text} style={{ opacity: live ? 1 : 0.6 }} />}
        onPress={() => (live ? router.push(`/paywall/email?mode=${mode}`) : social())}
      />
    </>
  );
}

// Shared layout for 14 · Create account, 15 · Android and 54 · Log in.
// Measured from Figma (frame 485px wide = 402pt phone, so px / 1.206 = pt), scaled to the phone width.
const heroSets = {
  signup: { imgs: [require('../assets/img/misc/auth-1.jpg'), require('../assets/img/misc/auth-2.jpg')], r: [10, 10] },
  login: { imgs: [require('../assets/img/misc/auth-3.jpg'), require('../assets/img/misc/auth-4.jpg')], r: [10, 21] },
};

export function AuthShell({
  hero,
  title,
  sub,
  after,
  foot,
  top,
}: {
  hero: 'signup' | 'login';
  title: string;
  sub: string;
  after: string;
  foot: React.ReactNode;
  top?: React.ReactNode;
}) {
  const { c } = useStore();
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  // Photo area scales with width, but also shrinks on short phones (iPhone SE) so the sign-in buttons stay on screen.
  const s = Math.min(W / 485, (H - insets.top - insets.bottom) / 1000);
  const side = (W - 485 * s) / 2;
  const set = heroSets[hero];
  // Cards placed by their centres, as in Figma (left: centre 150,363 · right: centre 320,347; logo bottom = 117).
  const card = (src: number, w: number, h: number, cx: number, cy: number, rot: string, r: number) => (
    <View
      style={{
        position: 'absolute',
        width: w * s,
        height: h * s,
        left: side + (cx - w / 2) * s,
        top: (cy - 117 - h / 2) * s,
        transform: [{ rotate: rot }],
        borderRadius: r,
        overflow: 'hidden',
        backgroundColor: c.line,
      }}>
      <Image source={src} style={{ width: '100%', height: '100%' }} contentFit="cover" />
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 2, paddingBottom: insets.bottom + 20 }}>
        <View style={{ height: 36, justifyContent: 'center', alignItems: 'center' }}>
          <Logo height={36} />
          {top ? <View style={{ position: 'absolute', left: 14 }}>{top}</View> : null}
        </View>
        {/* From logo bottom (117px) to the title (596px). */}
        <View style={{ height: 479 * s }}>
          {card(set.imgs[0], 227, 288, 150, 363, '-6.94deg', set.r[0])}
          {card(set.imgs[1], 247, 313, 320, 347, '8.31deg', set.r[1])}
        </View>
        <View style={{ paddingHorizontal: 20 * (W / 485), gap: H < 700 ? 18 : 26 }}>
          <View style={{ gap: 13 }}>
            <Text style={{ fontFamily: font.head, fontSize: 26.5, lineHeight: 30.5, letterSpacing: -1.06, color: c.text }}>{title}</Text>
            <Text style={{ fontFamily: font.tightMed, fontSize: 18.2, lineHeight: 22, letterSpacing: -0.55, color: c.textSoft }}>{sub}</Text>
          </View>
          <View style={{ gap: 13 }}>
            <SignInButtons after={after} figma mode={hero} />
          </View>
        </View>
        <View style={{ flex: 1, minHeight: 24 }} />
        <View style={{ alignItems: 'center' }}>{foot}</View>
      </ScrollView>
    </View>
  );
}

export function AuthFootLink({ lead, link, onPress }: { lead?: string; link: string; onPress: () => void }) {
  const { c } = useStore();
  return (
    <Pressable onPress={onPress} hitSlop={10}>
      <Text style={{ fontFamily: lead ? font.tightMed : font.bodySemi, fontSize: 13.3, letterSpacing: -0.13, color: c.textMuted, textAlign: 'center' }}>
        {lead ? `${lead} ` : ''}
        {lead ? <Text style={{ fontFamily: font.tightSemi, color: c.link, textDecorationLine: 'underline' }}>{link}</Text> : link}
      </Text>
    </Pressable>
  );
}
