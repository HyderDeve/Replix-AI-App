import { Image } from 'expo-image';
import { View } from 'react-native';

import { photoLooks } from '@/constants/catalog';
import { img } from '@/constants/data';
import { CreditsNotice } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { font, space } from '@/constants/theme';
import { openTool, ToolKey, toolInfo } from '@/lib/tools';
import { AppBar, Press, ProBadge, Screen, T } from '@/components/ui';

const find = (list: { id: string; image: any }[], id: string) => list.find((x) => x.id === id)?.image;

// Thumbnails from Figma 19 (906:5007). Remove background and Batch reuse the Photoshoot thumb in Figma,
// so they get their own real example instead (cut-out product, batch look) to tell them apart.
const thumbs: Record<ToolKey, any> = {
  photoshoot: require('../../assets/figma/tools/photo.jpg'),
  removebg: img.serum,
  batch: find(photoLooks, 'tone-on-tone'),
  ad: require('../../assets/figma/tools/ad.jpg'),
  ugc: require('../../assets/figma/tools/ugc.jpg'),
  concept: require('../../assets/figma/tools/concept.jpg'),
  video: require('../../assets/figma/tools/video.jpg'),
};

// Figma order.
const order: ToolKey[] = ['photoshoot', 'removebg', 'batch', 'ad', 'ugc', 'concept', 'video'];

// 19 · Tools. Grouped photo cards, 2 per row: a big example picture on top, name and one line below.
export default function Tools() {
  const { c, plan } = useStore();
  const groups: ('Photo' | 'Ads' | 'Videos')[] = ['Photo', 'Ads', 'Videos'];
  return (
    <Screen header={<AppBar title="Tools" back={false} />} bottomSpace={150}>
      <CreditsNotice />
      {groups.map((g) => (
        <View key={g} style={{ gap: space.md }}>
          <T v="h3" soft style={{ fontFamily: font.head, letterSpacing: -0.7 }}>
            {g}
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.md }}>
            {order
              .filter((k) => toolInfo[k].group === g)
              .map((k) => {
                const t = toolInfo[k];
                return (
                  <Press
                    key={k}
                    accessibilityLabel={t.name}
                    onPress={() => openTool(k, plan)}
                    style={{ width: '48.5%', backgroundColor: c.card, borderRadius: 16, overflow: 'hidden' }}>
                    <View style={{ height: 120, backgroundColor: c.cardAlt }}>
                      <Image source={thumbs[k]} style={{ flex: 1 }} contentFit="cover" />
                      {t.pro && plan === 'free' ? (
                        <View style={{ position: 'absolute', top: 8, right: 8 }}>
                          <ProBadge small />
                        </View>
                      ) : null}
                    </View>
                    <View style={{ padding: 12, gap: 2 }}>
                      <T v="label" numberOfLines={2} style={{ fontFamily: font.head, fontSize: 16, lineHeight: 19, letterSpacing: -0.16 }}>
                        {t.name}
                      </T>
                      <T v="small" muted numberOfLines={2}>
                        {t.sub}
                      </T>
                    </View>
                  </Press>
                );
              })}
          </View>
        </View>
      ))}
    </Screen>
  );
}
