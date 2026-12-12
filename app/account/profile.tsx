import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { live } from '@/lib/api/live';
import { useProfile } from '@/hooks/useProfile';
import { img } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { font } from '@/constants/theme';
import { AppBar, Btn, Screen, say, T } from '@/components/ui';

// 60 · Edit profile
export default function Profile() {
  const { c } = useStore();
  const me = useProfile();
  const [edited, setEdited] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const name = edited ?? me.name;
  const changed = edited !== null && edited.trim() !== '' && edited.trim() !== me.name;
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const save = async () => {
    if (!me.live) return leave();
    setBusy(true);
    try {
      await live.profile.setName(name);
      me.refresh();
      leave();
    } catch (e) {
      say('Could not save', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setBusy(false);
    }
  };
  const input = { fontFamily: font.bodyMed, fontSize: 17, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 16, height: 56 };
  return (
    <Screen header={<AppBar title="Edit profile" credits={false} />} footer={<Btn label={busy ? 'Saving…' : 'Save'} disabled={!changed || busy} onPress={save} />}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Image source={me.avatarUrl ? { uri: me.avatarUrl } : img.avatar} style={{ width: 110, height: 110, borderRadius: 55 }} />
      </View>
      <T v="label">Name</T>
      <TextInput value={name} onChangeText={setEdited} style={input} />
      <T v="label">Email</T>
      <TextInput value={me.email} editable={false} style={[input, { color: c.textMuted }]} />
      <T v="small" muted>
        Your email is the one you sign in with, so it can't be changed here. A new name is kept on this phone.
      </T>
    </Screen>
  );
}
