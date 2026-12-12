import { AlertCircle, BellOff, BellRing, Coins, CreditCard, Images, Sparkles, Video } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import { live } from '@/lib/api/live';
import { getNotifPermission, Permission, sendLocalTestNotification } from '@/lib/notify';
import { NotifPrefs, useStore } from '@/hooks/useStore';
import { settingTint } from '@/constants/theme';
import { AppBar, Group, Press, Row, say, Screen, SettingRow, T } from '@/components/ui';

// 58 · Notifications, per type. iPhone Settings style: grouped lists, small coloured icons, iOS switches.
// The "off" banner shows only when the phone has actually blocked notifications for Replix.
export default function Notifications() {
  const { c, notifPrefs: s, setNotifPref, isLive } = useStore();
  // Live: the master switch is kept on the backend (PATCH /preferences/notifications); the per-type switches stay on this phone.
  const lv = isLive('notifications');
  useEffect(() => {
    if (!lv) return;
    live.notifications
      .prefs()
      .then((p) => (Object.keys(labels) as (keyof NotifPrefs)[]).forEach((k) => setNotifPref(k, p[k])))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lv]);
  const [perm, setPerm] = useState<Permission | null>(null);
  const check = useCallback(() => {
    getNotifPermission().then(setPerm);
  }, []);
  useEffect(() => {
    check();
    // Re-check when coming back from the phone's Settings app.
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, [check]);

  const set = (k: keyof NotifPrefs) => (v: boolean) => {
    setNotifPref(k, v);
    if (lv) {
      live.notifications.setPrefs({ ...s, [k]: v }).catch((e) => {
        setNotifPref(k, !v);
        say("Couldn't save that", e instanceof Error ? e.message : String(e));
      });
    }
    say(v ? 'Turned on' : 'Turned off', labels[k]);
  };
  const sendTest = () =>
    sendLocalTestNotification()
      .then(() => say('Sent', 'It should show on this phone in a few seconds.'))
      .catch((e) => say("Couldn't send it", e instanceof Error ? e.message : String(e)));
  const openSettings = () => {
    if (Platform.OS === 'web') say('Notifications are blocked', 'Allow them in your browser settings for this site.');
    else Linking.openSettings();
  };

  return (
    <Screen header={<AppBar title="Notifications" credits={false} />}>
      {perm === 'denied' ? (
        <Press onPress={openSettings} style={{ backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }}>
          <Row gap={10}>
            <BellOff size={18} color={c.danger} />
            <T v="bodyMed" style={{ flex: 1 }}>
              Notifications are off on this phone
            </T>
            <T v="bodyMed" color={c.link}>
              Turn on
            </T>
          </Row>
        </Press>
      ) : null}
      <Group title="Your creations">
        <SettingRow icon={Video} tint={settingTint.video} label="Video ready" sub="When your video is done" value={s.video} onChange={set('video')} />
        <SettingRow icon={Images} tint={settingTint.ready} label="Ads and photos ready" sub="When new ads or photos are done" value={s.ready} onChange={set('ready')} />
        <SettingRow icon={AlertCircle} tint={settingTint.failed} label="Something failed" sub="We tell you and give the credits back" value={s.failed} onChange={set('failed')} />
      </Group>
      <Group title="Account">
        <SettingRow icon={Coins} tint={settingTint.low} label="Low credits" sub="When you have fewer than 20 credits" value={s.low} onChange={set('low')} />
        <SettingRow icon={CreditCard} tint={settingTint.billing} label="Billing problems" sub="If a payment or renewal fails" value={s.billing} onChange={set('billing')} />
      </Group>
      <Group title="Marketing" footer="Off unless you turn it on. We never send more than one a week.">
        <SettingRow icon={Sparkles} tint={settingTint.tips} label="Tips and offers" sub="New styles, ideas and deals" value={s.marketing} onChange={set('marketing')} />
      </Group>
      {perm === 'granted' && Platform.OS !== 'web' ? (
        <Press onPress={sendTest} style={{ backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }}>
          <Row gap={10}>
            <BellRing size={18} color={c.link} />
            <T v="bodyMed" color={c.link}>
              Send a test notification
            </T>
          </Row>
        </Press>
      ) : null}
    </Screen>
  );
}

const labels: Record<keyof NotifPrefs, string> = {
  video: 'Video ready',
  ready: 'Ads and photos ready',
  failed: 'Something failed',
  low: 'Low credits',
  billing: 'Billing problems',
  marketing: 'Tips and offers',
};
