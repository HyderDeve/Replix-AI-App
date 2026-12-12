import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBar, Btn, Screen, T, TextLink, say } from '@/components/ui';
import { font } from '@/constants/theme';
import { useSession } from '@/hooks/useSession';
import { useStore } from '@/hooks/useStore';
import { ApiError, authApi } from '@/lib/api';

const COOLDOWN = 30;

// 55 · Email sign-in. The Replix backend uses email + password: log in (POST /auth/login) or create an
// account (POST /auth/signup). A new account has to be verified from the email we send before the app
// lets it in, so after signing up there is a "check your email" step with a resend button.
export default function EmailAuth() {
  const { c, setSignedIn } = useStore();
  const { signIn, signUp } = useSession();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'login' | 'signup'>(params.mode === 'login' ? 'login' : 'signup');
  const [stage, setStage] = useState<'form' | 'verify'>('form');
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());
  const ready = validEmail && password.length >= 8 && (mode === 'login' || (first.trim() && last.trim()));

  const enter = () => {
    setSignedIn(true);
    router.dismissAll();
    router.replace('/(tabs)');
  };

  const resend = async () => {
    try {
      await authApi.resendVerification(email.trim());
      setLeft(COOLDOWN);
      say('Email sent', 'If this account is waiting to be verified, a new link is on its way.');
    } catch (e) {
      say("Couldn't send it", ApiError.from(e).userMessage);
    }
  };

  const logIn = async () => {
    setBusy(true);
    try {
      await signIn(email, password);
      enter();
    } catch (e) {
      const err = ApiError.from(e);
      // A new account can log in, but the app stays closed until its email is verified.
      if (err.status === 403) {
        say('Verify your email first', 'Open the link we emailed you, then log in again.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Resend the email', onPress: resend },
        ]);
      } else {
        say("Couldn't log in", err.userMessage);
      }
    } finally {
      setBusy(false);
    }
  };

  const createAccount = async () => {
    setBusy(true);
    try {
      const local = email.trim().split('@')[0].slice(0, 50) || 'replix';
      await signUp({ username: local, email: email.trim(), password, first_name: first.trim(), last_name: last.trim() });
      setLeft(COOLDOWN);
      setStage('verify');
    } catch (e) {
      say("Couldn't create your account", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!validEmail) return say('Enter your email first', 'We send the reset link to it.');
    try {
      say('Check your email', (await authApi.requestPasswordReset(email.trim())).message);
    } catch (e) {
      say("Couldn't send it", ApiError.from(e).userMessage);
    }
  };

  const input = { fontFamily: font.bodyMed, fontSize: 17, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 16, height: 56 };

  if (stage === 'verify')
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={{ paddingTop: insets.top + 1, paddingHorizontal: 16.5 }}>
          <Pressable accessibilityLabel="Back" onPress={() => setStage('form')} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
            <ChevronLeft size={22} color={c.text} strokeWidth={2.6} />
          </Pressable>
          <View style={{ marginTop: 26, gap: 13 }}>
            <Text style={{ fontFamily: font.head, fontSize: 26.5, lineHeight: 30.5, letterSpacing: -1.06, color: c.text }}>Check your email</Text>
            <Text style={{ fontFamily: font.tightMed, fontSize: 18.2, lineHeight: 22, letterSpacing: -0.36, color: c.textSoft }}>
              We sent a link to <Text style={{ fontFamily: font.tightSemi, color: c.text }}>{email.trim()}</Text>. Open it to verify your account, then come back here.
            </Text>
          </View>
          <View style={{ marginTop: 28, gap: 12 }}>
            <Btn label={busy ? 'Logging in…' : "I've verified my email"} disabled={busy} onPress={logIn} />
            <Btn label={left > 0 ? `Resend email · 0:${String(left).padStart(2, '0')}` : 'Resend email'} variant="secondary" disabled={left > 0 || busy} onPress={resend} />
          </View>
          <T v="tiny" muted center style={{ marginTop: 14 }}>
            Can't find it? Check your spam folder.
          </T>
        </View>
      </View>
    );

  return (
    <Screen
      header={<AppBar title={mode === 'login' ? 'Log in' : 'Create account'} credits={false} />}
      footer={
        <>
          <Btn
            label={busy ? (mode === 'login' ? 'Logging in…' : 'Creating…') : mode === 'login' ? 'Log in' : 'Create account'}
            disabled={!ready || busy}
            onPress={mode === 'login' ? logIn : createAccount}
          />
          <TextLink label={mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'} onPress={() => setMode(mode === 'login' ? 'signup' : 'login')} />
        </>
      }>
      <T v="h1" style={{ marginTop: 20 }}>
        {mode === 'login' ? 'Welcome back' : 'Create your account'}
      </T>
      <T soft>{mode === 'login' ? 'Log in with your email and password.' : 'Your photos, ads and credits stay safe in your account.'}</T>
      {mode === 'signup' ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TextInput value={first} onChangeText={setFirst} placeholder="First name" placeholderTextColor={c.textMuted} autoComplete="given-name" textContentType="givenName" style={[input, { flex: 1 }]} />
          <TextInput value={last} onChangeText={setLast} placeholder="Last name" placeholderTextColor={c.textMuted} autoComplete="family-name" textContentType="familyName" style={[input, { flex: 1 }]} />
        </View>
      ) : null}
      <TextInput
        autoFocus
        value={email}
        onChangeText={setEmail}
        placeholder="you@yourstore.com"
        placeholderTextColor={c.textMuted}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        style={input}
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder={mode === 'login' ? 'Password' : 'Password (at least 8 characters)'}
        placeholderTextColor={c.textMuted}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        textContentType={mode === 'login' ? 'password' : 'newPassword'}
        style={input}
      />
      {mode === 'login' ? (
        <Pressable onPress={forgot} hitSlop={8} accessibilityRole="button">
          <T muted>Forgot your password?</T>
        </Pressable>
      ) : null}
    </Screen>
  );
}
