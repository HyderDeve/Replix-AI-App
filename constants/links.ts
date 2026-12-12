import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform } from 'react-native';

// Real pages on the Replix website (checked live 2026-12-10).
export const PRIVACY_URL = 'https://replixai.co/privacy';
export const TERMS_URL = 'https://replixai.co/terms';
export const FAQ_URL = 'https://replixai.co/#faq';
export const SUPPORT_EMAIL = 'info@replixai.co';

// Opens a page inside the app (Safari view / Chrome custom tab); a new tab on web.
export async function openPage(url: string) {
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener');
    return;
  }
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    await Linking.openURL(url);
  }
}

// Store subscription settings, where people cancel or change a plan.
export function openSubscriptions() {
  return Linking.openURL(Platform.OS === 'android' ? 'https://play.google.com/store/account/subscriptions?package=co.replixai.app' : 'https://apps.apple.com/account/subscriptions');
}
