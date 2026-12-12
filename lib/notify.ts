import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

export type Permission = 'granted' | 'denied' | 'undetermined';

// The phone's real notification permission. On the web preview it reads the browser's setting.
export async function getNotifPermission(): Promise<Permission> {
  if (Platform.OS === 'web') {
    const p = typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'default';
    return p === 'granted' ? 'granted' : p === 'denied' ? 'denied' : 'undetermined';
  }
  try {
    const r = await Notifications.getPermissionsAsync();
    return r.granted ? 'granted' : r.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'undetermined';
  }
}

export async function askNotifPermission(): Promise<Permission> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'undetermined';
    const p = await window.Notification.requestPermission();
    return p === 'granted' ? 'granted' : p === 'denied' ? 'denied' : 'undetermined';
  }
  try {
    const r = await Notifications.requestPermissionsAsync();
    return r.granted ? 'granted' : r.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'undetermined';
  }
}

// Once at app start: how notifications show while the app is open, and the Android channel
// (Android 8+ needs one; Android 13+ also needs the runtime permission asked in 27b).
export async function setupNotifications() {
  if (Platform.OS === 'web') return;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
    });
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('results', {
        name: 'Your photos and videos',
        description: 'When your photos, ads and videos are ready, or if something fails.',
        importance: AndroidImportance.DEFAULT,
      });
    }
  } catch {
    // Expo Go limits push on Android; the store build has full support.
  }
}

// "Send a test notification" (Account → Notifications): shows on this phone straight away, no server needed.
export async function sendLocalTestNotification(): Promise<void> {
  if (Platform.OS === 'web') throw new Error('Test notifications work on the phone, not in the browser.');
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Replix', body: 'This is how your "ready" notifications will look.' },
    trigger: null,
  });
}
