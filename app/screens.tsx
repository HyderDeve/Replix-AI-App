import { router } from 'expo-router';
import { View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { AppBar, ListRow, Screen, T } from '@/components/ui';

// Review helper: every screen, numbered like the Figma file, one tap away.
const groups: [string, [string, string][]][] = [
  ['1 · First run', [['1 Welcome', '/onboarding/welcome'], ['2 Question 1', '/onboarding/q1'], ['3 Question 2', '/onboarding/q2'], ['4 Add your product photo', '/onboarding/photo'], ['5 Camera ask', '/onboarding/camera'], ['6 What to make', '/onboarding/what'], ['7a Pick a background', '/onboarding/style?kind=photo'], ['7b Pick an ad style', '/onboarding/style?kind=ad'], ['8 Making it', '/onboarding/making?kind=photo'], ['9 First result', '/onboarding/result?kind=photo']]],
  ['2 · Free trial and sign-in', [['10 Try it free', '/paywall/try'], ['11 Trial reminder', '/paywall/reminder'], ['12 Paywall', '/paywall'], ['13 Closing the paywall', '/paywall/leave'], ['14/15 Create account', '/paywall/signup'], ['54 Log in', '/paywall/login'], ['55 Email code', '/paywall/email']]],
  ['3 · Home and tabs', [['16 Home', '/(tabs)'], ['18 Start from a photo', '/start'], ['19 Tools', '/(tabs)/tools'], ['20 Library', '/(tabs)/library'], ['21 Brand kit', '/(tabs)/brand'], ['22 Account', '/account'], ['29 Manage plan', '/account/plan']]],
  ['4 · Product photo', [['31 Check your photo', '/photo/check'], ['32 Pick a product', '/product-picker'], ['34 Product detail', '/product/serum'], ['35 Add product', '/product/new'], ['70 Remove background', '/create/remove-bg']]],
  ['5 · Photos and ads', [['23 Template detail', '/template/bf1'], ['24 Photoshoot', '/create/photoshoot'], ['25 Ad step 1', '/create/ad'], ['25b Ad step 2', '/create/ad-words'], ['45 Making (photos)', '/making'], ['46 Photoshoot result', '/result/photos'], ['47 Ad result', '/result/ad'], ['48 Edit ad', '/result/edit-ad'], ['75 Edit photo', '/result/edit-photo']]],
  ['6 · Videos', [['43 Product video', '/create/video'], ['26 Concept ad', '/create/concept'], ['26c Check your scenes', '/create/concept-story'], ['26b UGC ad', '/create/ugc'], ['40 Add a person', '/person-picker'], ['27b Notifications ask', '/making/notify'], ['28 Video result', '/result/video'], ['44 Video didn\'t finish', '/result/failed'], ['57 Not enough credits', '/no-credits?need=18']]],
  ['7 · Library', [['49 Library item', '/library/l3'], ['53 Create character', '/library/character']]],
  ['8 · Account and credits', [['56 Get credits', '/credits'], ['58 Notifications', '/account/notifications'], ['59 Help and feedback', '/account/help'], ['60 Edit profile', '/account/profile'], ['61 Delete account', '/account/delete']]],
  ['9 · Brand kit', [['62 Reading your website', '/brand/scan'], ['63 Edit colours', '/brand/colours'], ['64 Edit fonts', '/brand/fonts'], ['65 Switch brand', '/brand/switch']]],
  ['10 · New', [['71 Import from Shopify', '/shopify'], ['72 Choose products', '/shopify/choose'], ['73 Batch photoshoot', '/create/batch']]],
];

export default function Screens() {
  const { c } = useStore();
  return (
    <Screen header={<AppBar title="All screens" credits={false} />}>
      <T soft>Numbers match the Figma file. Some screens show states you can also reach in the app (Library empty, Products, Characters, free plan Home).</T>
      {groups.map(([g, items]) => (
        <View key={g}>
          <T v="h3" color={c.link} style={{ marginTop: 10 }}>
            {g}
          </T>
          {items.map(([label, href]) => (
            <ListRow key={href + label} label={label} onPress={() => router.push(href as never)} />
          ))}
        </View>
      ))}
    </Screen>
  );
}
