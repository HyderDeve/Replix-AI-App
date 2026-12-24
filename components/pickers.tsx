import { Image } from 'expo-image';
import { Check, ImagePlus, Sparkles, X } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CatalogItem } from '@/constants/catalog';
import { Template, templateGroups, templates } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { pickPhoto } from '@/lib/pick';
import { live } from '@/lib/api/live';
import type { WriteField } from '@/lib/api/types';
import { font, pad } from '@/constants/theme';
import { FilterChip, Press, ProBadge, say, T } from '@/components/ui';

// Horizontal strip of real photos to pick from (used by "piece by piece").
export function ImageStrip({
  items,
  value,
  onChange,
  optional,
  size = 92,
  upload,
  noneLabel = 'None',
}: {
  items: CatalogItem[];
  value: string | null;
  onChange: (id: string | null) => void;
  optional?: boolean;
  size?: number;
  upload?: string; // label for an "upload your own" tile at the start
  noneLabel?: string;
}) {
  const { c } = useStore();
  const [uri, setUri] = useState<string | null>(null);
  const doUpload = async () => {
    const u = await pickPhoto('library');
    if (u) {
      setUri(u);
      onChange('upload');
    }
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad }} contentContainerStyle={{ paddingHorizontal: pad, gap: 10 }}>
      {upload ? (
        <Press onPress={doUpload} style={{ width: size, gap: 6 }}>
          {uri ? (
            <View>
              <Image source={{ uri }} style={{ width: size, height: size * 1.2, borderRadius: 12, borderWidth: value === 'upload' ? 2.5 : 0, borderColor: c.primary }} contentFit="cover" />
              {value === 'upload' ? (
                <View style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={12} color={c.onPrimary} strokeWidth={3} />
                </View>
              ) : null}
            </View>
          ) : (
            <View style={{ width: size, height: size * 1.2, borderRadius: 12, backgroundColor: c.cardAlt, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
              <ImagePlus size={22} color={c.text} />
            </View>
          )}
          <T v="tiny" center color={c.link} numberOfLines={1}>
            {uri ? 'Yours' : upload}
          </T>
        </Press>
      ) : null}
      {optional ? (
        <Press onPress={() => onChange(null)} style={{ width: size, gap: 6 }}>
          <View style={{ width: size, height: size * 1.2, borderRadius: 12, backgroundColor: c.card, borderWidth: value === null ? 2.5 : 1, borderColor: value === null ? c.primary : c.line, alignItems: 'center', justifyContent: 'center' }}>
            <X size={22} color={c.textMuted} />
          </View>
          <T v="tiny" muted center numberOfLines={1}>
            {noneLabel}
          </T>
        </Press>
      ) : null}
      {items.map((it) => {
        const on = value === it.id;
        return (
          <Press key={it.id} accessibilityLabel={it.name} accessibilityState={{ selected: on }} onPress={() => onChange(it.id)} style={{ width: size, gap: 6 }}>
            <View>
              <Image source={it.image} style={{ width: size, height: size * 1.2, borderRadius: 12, borderWidth: on ? 2.5 : 0, borderColor: c.primary }} contentFit="cover" />
              {on ? (
                <View style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={12} color={c.onPrimary} strokeWidth={3} />
                </View>
              ) : null}
            </View>
            {/* No caption: the photo shows the scene / prop / pose. The name is read out by screen readers. */}
          </Press>
        );
      })}
    </ScrollView>
  );
}

// Full template browser in a sheet: filters on top, 2-column grid, tap to pick.
export function TemplateBrowser({ kind, visible, value, onPick, onClose }: { kind: Template['kind']; visible: boolean; value: string | null; onPick: (id: string) => void; onClose: () => void }) {
  const { c, plan } = useStore();
  const insets = useSafeAreaInsets();
  const [group, setGroup] = useState('All');
  const list = templates.filter((t) => t.kind === kind && (group === 'All' || t.group === group));
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: pad, paddingBottom: 12 }}>
          <T v="h2">{kind === 'Ads' ? 'Ad styles' : 'Templates'}</T>
          <Press onPress={onClose} hitSlop={10}>
            <T v="bodyMed" color={c.link}>
              Done
            </T>
          </Press>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingHorizontal: pad, gap: 8, paddingBottom: 12, alignItems: 'center' }}>
          {['All', ...templateGroups[kind]].map((g) => (
            <FilterChip key={g} label={g} selected={group === g} onPress={() => setGroup(g)} />
          ))}
        </ScrollView>
        <ScrollView contentContainerStyle={{ paddingHorizontal: pad, paddingBottom: insets.bottom + 30, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {list.map((t) => {
            const on = value === t.id;
            return (
              <Press
                key={t.id}
                onPress={() => {
                  onPick(t.id);
                  onClose();
                }}
                accessibilityLabel={t.name}
                style={{ width: '48.5%', gap: 6 }}>
                <View>
                  <Image source={t.image} style={{ width: '100%', aspectRatio: kind === 'Ads' ? 1 : 0.8, borderRadius: 14, borderWidth: on ? 3 : 0, borderColor: c.primary }} contentFit="cover" />
                  {t.pro && plan === 'free' ? (
                    <View style={{ position: 'absolute', top: 8, right: 8 }}>
                      <ProBadge small />
                    </View>
                  ) : null}
                </View>
              </Press>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

// Text box with a "Write with AI" / "Suggest with AI" button (as in the web studio).
// Live: the server writes it (POST /write). Sample mode: fills a sample.
export function AiField({
  value,
  onChange,
  placeholder,
  ai = 'Write with AI',
  field,
  samples,
  minHeight = 96,
}: {
  value: string;
  onChange: (t: string) => void;
  placeholder: string;
  ai?: string;
  field: WriteField;
  samples: string[];
  minHeight?: number;
}) {
  const { c, isLive, product, hasProduct } = useStore();
  const [busy, setBusy] = useState(false);
  const [n, setN] = useState(0);
  const write = () => {
    setBusy(true);
    if (isLive('jobs')) {
      live.jobs
        .write(field, hasProduct ? product : { name: '', desc: '' })
        .then(onChange)
        .catch((e) => say("Couldn't write that", e instanceof Error ? e.message : String(e)))
        .finally(() => setBusy(false));
      return;
    }
    setTimeout(() => {
      onChange(samples[n % samples.length]);
      setN(n + 1);
      setBusy(false);
    }, 900);
  };
  return (
    <View style={{ backgroundColor: c.card, borderRadius: 16, padding: 14, gap: 10 }}>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        style={{ fontFamily: font.body, fontSize: 16, lineHeight: 22, color: c.text, minHeight, textAlignVertical: 'top', padding: 0 }}
      />
      <Press onPress={write} disabled={busy} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.cardAlt, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7 }}>
        {busy ? <ActivityIndicator size="small" color={c.link} /> : <Sparkles size={15} color={c.link} />}
        <T v="small" color={c.link} style={{ fontFamily: font.bodySemi }}>
          {busy ? 'Writing…' : value ? (ai.startsWith('Suggest') ? 'Another idea' : 'Rewrite with AI') : ai}
        </T>
      </Press>
    </View>
  );
}
