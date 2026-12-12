import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Linking, Platform, View } from 'react-native';

import { askNotifPermission } from '@/lib/notify';
import { useStore } from '@/hooks/useStore';
import { easedFade, font, light, space } from '@/constants/theme';
import { Btn, Logo, say, Screen, T } from '@/components/ui';

// 27b · Notifications ask (Figma 906:1862). Phone lock screen with the Replix notification, fading into the page.
// Shown once, right after the first video starts, so the reason is obvious.
export default function Notify() {
  const { c, setAskedNotifications } = useStore();
  const next = () => {
    setAskedNotifications(true);
    router.replace('/making');
  };
  // "Allow" shows the phone's own permission prompt, then carries on either way.
  // If they said no before, the phone won't ask again: offer Settings instead.
  const allow = async () => {
    const p = await askNotifPermission();
    if (p === 'granted') return next();
    if (p === 'denied' && Platform.OS !== 'web') {
      return say('Notifications are off', 'Turn them on in Settings to hear when your video is ready.', [
        { text: 'Not now', style: 'cancel', onPress: next },
        { text: 'Open Settings', onPress: () => { Linking.openSettings(); next(); } },
      ]);
    }
    next();
  };
  const fade = easedFade(c.bg);
  return (
    <Screen
      footer={
        <View style={{ gap: space.md }}>
          <Btn label="Allow notifications" onPress={allow} />
          <Btn label="Not now" variant="secondary" onPress={next} />
        </View>
      }>
      <View style={{ height: 330, alignItems: 'center', overflow: 'hidden', marginTop: space.sm, marginHorizontal: -20 }}>
        <Image source={require('../../assets/figma/notify/phone.png')} style={{ width: 312, height: 509 }} contentFit="cover" />
        <LinearGradient pointerEvents="none" colors={fade.colors as [string, string, ...string[]]} locations={fade.locations as [number, number, ...number[]]} style={{ position: 'absolute', left: 0, right: 0, top: 110, height: 220 }} />
        <View style={{ position: 'absolute', top: 182, width: 200, height: 58, borderRadius: 11, backgroundColor: light.veil, paddingHorizontal: 10, paddingTop: 9, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Logo height={12} light />
            <T v="tiny" color={light.textSoft} style={{ fontFamily: font.head, fontSize: 10 }}>
              now
            </T>
          </View>
          <T v="tiny" color={light.text} style={{ fontFamily: font.head, fontSize: 11 }}>
            Your video ad is ready
          </T>
        </View>
      </View>
      <View style={{ gap: space.md }}>
        <T v="h1" center>
          Know the moment your ad is ready
        </T>
        <T soft center style={{ fontFamily: font.tight, fontSize: 18, lineHeight: 23 }}>
          Videos take a few minutes. We'll ping you, so you don't have to wait on this screen.
        </T>
      </View>
    </Screen>
  );
}
