import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Check, Minus, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { cost, templates } from '@/constants/data';
import { useGenerate } from '@/hooks/useGenerate';
import { aspectOf } from '@/lib/jobreq';
import { CreditsNotice, ErrorState, SkelGrid } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { pad } from '@/constants/theme';
import { AppBar, Btn, Card, FilterChip, Press, ProBadge, Row, Screen, StepLabel, Switcher, T } from '@/components/ui';

// 73/74 · Batch photoshoot, redesigned for people who aren't photo experts:
// 3 short steps, ONE decision per step, big pictures, plain words, good defaults.
//   1. Which products?   2. One look for all of them   3. Check the total and make.
// Nothing technical is asked (no "aspect ratio", no "piece by piece"): size is "Where will you use them?".

const lookTabs = [
  { key: 'Studio', label: 'Clean studio' },
  { key: 'Lifestyle', label: 'Real-life scenes' },
  { key: 'With a model', label: 'With a person' },
] as const;

const uses = [
  { key: 'Square', label: 'My online store', sub: 'Square, like Shopify and Amazon', w: 1, h: 1 },
  { key: 'Portrait', label: 'Instagram and Facebook posts', sub: 'Tall post (4:5)', w: 4, h: 5 },
  { key: 'Story', label: 'Stories, Reels and TikTok', sub: 'Full screen (9:16)', w: 9, h: 16 },
] as const;

export default function Batch() {
  const { c, products: realProducts, productId, plan, devView, setDevView, isLive } = useStore();
  // Live: the server's price (2 credits a photo); it has no cut-out add-on.
  const lv = isLive('jobs');
  const products = devView === 'empty' ? [] : realProducts;
  const generate = useGenerate();
  const [step, setStep] = useState(1);
  const [sel, setSel] = useState<string[]>([]);
  const [tab, setTab] = useState<(typeof lookTabs)[number]['key']>('Studio');
  const [look, setLook] = useState<string | null>(null);
  const [per, setPer] = useState(2);
  const [use, setUse] = useState<(typeof uses)[number]['key'] | null>(null);
  const [clean, setClean] = useState(false);

  // A product added from the picker is ticked straight away.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (productId) setSel((s) => (s.includes(productId) ? s : [...s, productId]));
  }, [productId]);

  const chosen = products.filter((p) => sel.includes(p.id));
  const lookT = templates.find((t) => t.id === look);
  const photos = chosen.length * per;
  const each = cost.photo + (clean && !lv ? cost.removeBg : 0);
  const total = photos * each;
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const back = () => (step > 1 ? setStep(step - 1) : router.back());

  const footer =
    step === 1 ? (
      <Btn label={sel.length < 2 ? 'Pick at least 2 products' : `Next · ${sel.length} products`} disabled={sel.length < 2} onPress={() => setStep(2)} />
    ) : step === 2 ? (
      <Btn label={look ? 'Next · check and make' : 'Pick a look'} disabled={!look} onPress={() => setStep(3)} />
    ) : (
      <Btn
        label={use ? `Make ${photos} photos · ${total} credits` : 'Pick where you will use them'}
        disabled={!use}
        onPress={() =>
          generate({
            tool: 'batch',
            label: 'Batch photoshoot',
            credits: total,
            count: photos,
            detail: `${lookT?.name ?? ''} · ${chosen.length} products`,
            products: chosen.map((p) => p.id),
            request: { studio: 'photo', kind: 'photo', aspect: aspectOf(use), count: per, inputs: { studio: 'photo', mode: 'templates', templateId: `pt_${look}` } },
          })
        }
      />
    );

  return (
    <Screen header={<AppBar title="Batch photoshoot" onBack={back} />} footer={footer}>
      <StepLabel step={step} of={3} text={step === 1 ? 'Your products' : step === 2 ? 'One look for all' : 'Check and make'} />
      <CreditsNotice />

      {step === 1 ? (
        <>
          <View style={{ gap: 6 }}>
            <T v="h2">Which products?</T>
            <T soft>Tap the products you want to shoot. They all get the same look, so your store looks neat.</T>
          </View>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="small" muted>
              {sel.length} of {products.length} picked
            </T>
            <Press hitSlop={8} disabled={!products.length} style={{ opacity: products.length ? 1 : 0 }} onPress={() => setSel(sel.length === products.length ? [] : products.map((p) => p.id))}>
              <T v="bodyMed" color={c.link}>
                {sel.length === products.length ? 'Clear all' : 'Pick all'}
              </T>
            </Press>
          </Row>
          {devView === 'loading' ? (
            <SkelGrid cols={2} n={4} h={170} gap={12} labels />
          ) : devView === 'error' ? (
            <ErrorState kind="offline" onRetry={() => setDevView('filled')} help={false} />
          ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {products.length === 0 ? (
              <T soft style={{ width: '100%' }}>
                You have no saved products yet. Add at least 2 to shoot them together.
              </T>
            ) : null}
            <Press onPress={() => router.push('/product-picker')} style={{ width: '47.8%' }}>
              <View style={{ aspectRatio: 1, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Plus size={24} color={c.text} />
                </View>
                <T v="label" color={c.link}>
                  Add a product
                </T>
              </View>
            </Press>
            {products.map((p) => {
              const on = sel.includes(p.id);
              return (
                <Press key={p.id} onPress={() => toggle(p.id)} style={{ width: '47.8%', gap: 6 }}>
                  <View>
                    <Image source={p.uri ? { uri: p.uri } : p.image} style={{ aspectRatio: 1, borderRadius: 18, backgroundColor: c.card, borderWidth: on ? 3 : 0, borderColor: c.primary }} contentFit="cover" />
                    <View style={{ position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: on ? c.primary : c.onMedia, backgroundColor: on ? c.primary : c.scrimSoft, alignItems: 'center', justifyContent: 'center' }}>
                      {on ? <Check size={16} color={c.onPrimary} strokeWidth={3} /> : null}
                    </View>
                  </View>
                  <T v="label" numberOfLines={1} style={{ paddingHorizontal: 2 }}>
                    {p.name}
                  </T>
                </Press>
              );
            })}
          </View>
          )}
        </>
      ) : null}

      {step === 2 ? (
        <>
          <View style={{ gap: 6 }}>
            <T v="h2">Pick one look</T>
            <T soft>Every product gets this look. Tap a photo to choose it.</T>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: pad, gap: 8 }}>
            {lookTabs.map((t) => (
              <FilterChip key={t.key} label={t.label} selected={tab === t.key} onPress={() => setTab(t.key)} />
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {templates
              .filter((t) => t.kind === 'Photo' && t.group === tab)
              .map((t) => {
                const on = look === t.id;
                return (
                  <Press key={t.id} onPress={() => (t.pro && plan === 'free' ? router.push('/paywall') : setLook(t.id))} style={{ width: '47.8%', gap: 6 }}>
                    <View>
                      <Image source={t.image} style={{ aspectRatio: 4 / 5, borderRadius: 18, borderWidth: on ? 3 : 0, borderColor: c.primary }} contentFit="cover" />
                      {on ? (
                        <View style={{ position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                          <Check size={16} color={c.onPrimary} strokeWidth={3} />
                        </View>
                      ) : null}
                      {t.pro ? (
                        <View style={{ position: 'absolute', top: 10, left: 10 }}>
                          <ProBadge small />
                        </View>
                      ) : null}
                    </View>
                    <T v="label" numberOfLines={1} style={{ paddingHorizontal: 2 }}>
                      {t.name}
                    </T>
                  </Press>
                );
              })}
          </View>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <View style={{ gap: 6 }}>
            <T v="h2">Check and make</T>
            <T soft>Here's what you'll get. Change anything by going back.</T>
          </View>

          {/* What you'll get: each product shown on the chosen look. */}
          <Card style={{ gap: 12 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="label">{lookT?.name}</T>
              <Press hitSlop={8} onPress={() => setStep(2)}>
                <T v="bodyMed" color={c.link}>
                  Change
                </T>
              </Press>
            </Row>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {chosen.map((p) => (
                <View key={p.id} style={{ width: 96, gap: 4 }}>
                  <View style={{ width: 96, height: 120, borderRadius: 12, overflow: 'hidden' }}>
                    <Image source={lookT?.image} style={{ position: 'absolute', inset: 0 }} contentFit="cover" />
                    <Image source={p.uri ? { uri: p.uri } : p.image} style={{ position: 'absolute', left: 24, right: 24, bottom: 14, height: 56, borderRadius: 8, borderWidth: 2, borderColor: c.onMedia }} contentFit="cover" />
                  </View>
                  <T v="tiny" soft numberOfLines={1}>
                    {p.name}
                  </T>
                </View>
              ))}
            </ScrollView>
          </Card>

          <T v="h3">Where will you use them?</T>
          <View style={{ gap: 10 }}>
            {uses.map((u) => {
              const on = use === u.key;
              return (
                <Press key={u.key} onPress={() => setUse(u.key)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.card, borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: on ? c.primary : 'transparent' }}>
                  <View style={{ width: 34, alignItems: 'center' }}>
                    <View style={{ width: (26 * u.w) / Math.max(u.w, u.h), height: (26 * u.h) / Math.max(u.w, u.h), borderRadius: 4, borderWidth: 2, borderColor: on ? c.primary : c.textMuted }} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T v="label">{u.label}</T>
                    <T v="small" muted>
                      {u.sub}
                    </T>
                  </View>
                  <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? c.primary : c.line, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.primary }} /> : null}
                  </View>
                </Press>
              );
            })}
          </View>

          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T v="label">Photos of each product</T>
              <T v="small" muted>
                Different angles of the same look
              </T>
            </View>
            <Row gap={12}>
              <Press accessibilityLabel="Fewer photos" disabled={per <= 1} onPress={() => setPer(per - 1)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: per <= 1 ? 0.35 : 1 }}>
                <Minus size={18} color={c.text} />
              </Press>
              <T v="h2" style={{ minWidth: 18, textAlign: 'center' }}>
                {per}
              </T>
              <Press accessibilityLabel="More photos" disabled={per >= 4} onPress={() => setPer(per + 1)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: per >= 4 ? 0.35 : 1 }}>
                <Plus size={18} color={c.text} />
              </Press>
            </Row>
          </Card>

          {lv ? null : (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T v="label">Clean cut-out first (recommended)</T>
              <T v="small" muted>
                Removes the old background for sharper results · +1 credit a photo
              </T>
            </View>
            <Switcher value={clean} onChange={setClean} />
          </Card>
          )}

          {/* The bill in plain words, so there are no surprises. */}
          <Card style={{ gap: 8, backgroundColor: c.cardAlt }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T soft>
                {chosen.length} products × {per} photos
              </T>
              <T v="label">{photos} photos</T>
            </Row>
            <Row style={{ justifyContent: 'space-between' }}>
              <T soft>
                {each} credits a photo
              </T>
              <T v="label">{total} credits</T>
            </Row>
            <T v="small" muted>
              Ready in about a minute. We'll let you know.
            </T>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
