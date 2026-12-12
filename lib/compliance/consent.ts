import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

// AI data consent, asked once before the first photo upload (App Store 5.1.2(i), Play User Data policy).
const KEY = 'replix.aiConsent.v1';
let cached: boolean | null = null;
let waiting: ((ok: boolean) => void) | null = null;

export async function hasAiConsent(): Promise<boolean> {
  if (cached !== null) return cached;
  cached = (await AsyncStorage.getItem(KEY)) === 'yes';
  return cached;
}

// Resolves true once the person agrees (opens the consent screen the first time), false if they say no.
export async function ensureAiConsent(): Promise<boolean> {
  if (await hasAiConsent()) return true;
  return new Promise((resolve) => {
    waiting = resolve;
    router.push('/consent');
  });
}

// Called by the consent screen.
export async function answerAiConsent(ok: boolean) {
  if (ok) {
    cached = true;
    await AsyncStorage.setItem(KEY, 'yes');
  }
  const w = waiting;
  waiting = null;
  w?.(ok);
}

// Account → Privacy: lets people take it back.
export async function resetAiConsent() {
  cached = false;
  await AsyncStorage.removeItem(KEY);
}
