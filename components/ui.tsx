import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, Check, ChevronLeft, ChevronRight, Upload, X } from 'lucide-react-native';

import { viewfinderXml } from '@/constants/figmaIcons';
import React from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  PressableProps,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { logoXml } from '@/constants/logo';

import { img } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { dark, easedFade, font, light, pad, primaryGradient, proGradient, proGradientDir, radius, space } from '@/constants/theme';

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync();
};

// ---------- Text ----------

type V = 'hero' | 'h1' | 'h2' | 'h3' | 'title' | 'body' | 'bodyMed' | 'small' | 'tiny' | 'label';
// Type scale: see theme.ts. Each level has a default text colour, so hierarchy comes for free:
// headings and labels = text, body and small = textSoft, tiny = textMuted.
const sizes: Record<V, TextStyle> = {
  hero: { fontFamily: font.head, fontSize: 34, lineHeight: 40, letterSpacing: -1 },
  h1: { fontFamily: font.head, fontSize: 28, lineHeight: 34, letterSpacing: -0.8 },
  h2: { fontFamily: font.headBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.6 },
  h3: { fontFamily: font.head, fontSize: 18, lineHeight: 24, letterSpacing: -0.3 },
  title: { fontFamily: font.head, fontSize: 18, lineHeight: 24, letterSpacing: -0.3 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 22 },
  bodyMed: { fontFamily: font.bodyMed, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: font.body, fontSize: 14, lineHeight: 20 },
  tiny: { fontFamily: font.bodyMed, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: font.head, fontSize: 16, lineHeight: 22, letterSpacing: -0.2 },
};
const level: Record<V, 'text' | 'textSoft' | 'textMuted'> = {
  hero: 'text', h1: 'text', h2: 'text', h3: 'text', title: 'text', label: 'text', bodyMed: 'text',
  body: 'textSoft', small: 'textSoft', tiny: 'textMuted',
};

export function T({ v = 'body', soft, muted, center, color, style, ...rest }: TextProps & { v?: V; soft?: boolean; muted?: boolean; center?: boolean; color?: string }) {
  const { c } = useStore();
  return (
    <Text
      {...rest}
      style={[sizes[v], { color: color ?? (muted ? c.textMuted : soft ? c.textSoft : c[level[v]]) }, center && { textAlign: 'center' }, style]}
    />
  );
}

// ---------- Layout ----------

// Smooth edge fade in the page colour (eased, many stops: no banding). `to` = where it's solid.
export function Fade({ to = 'top', style }: { to?: 'top' | 'bottom'; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  const f = easedFade(c.bg);
  const colors = (to === 'top' ? [...f.colors].reverse() : f.colors) as unknown as readonly [string, string, ...string[]];
  return <LinearGradient pointerEvents="none" colors={colors} locations={f.locations as unknown as readonly [number, number, ...number[]]} style={[StyleSheet.absoluteFill, style]} />;
}

export function Screen({
  children,
  footer,
  scroll = true,
  header,
  bottomSpace = 0,
  style,
  noPad,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
  header?: React.ReactNode;
  scroll?: boolean;
  bottomSpace?: number;
  style?: StyleProp<ViewStyle>;
  noPad?: boolean;
}) {
  const { c } = useStore();
  const insets = useSafeAreaInsets();
  const [scrollY] = React.useState(() => new Animated.Value(0));
  // Footer height is measured, so the last content is never hidden behind a tall footer (button + small print).
  const [footH, setFootH] = React.useState(120);
  const body = (
    <View style={[{ paddingHorizontal: noPad ? 0 : pad, gap: space.xl, paddingBottom: (footer ? footH + space.sm : space.xxl) + bottomSpace }, style]}>{children}</View>
  );
  return (
    // Lifts the content and the footer button above the keyboard (inputs on email, brand kit, profile…).
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: insets.top + 6 }}>{header}</View>
      {scroll ? (
        <View style={{ flex: 1 }}>
          <Animated.ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: 8 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}>
            {body}
          </Animated.ScrollView>
          {/* Soft fade under the header once content scrolls under it (no hard cut line). */}
          <Animated.View
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 36, opacity: scrollY.interpolate({ inputRange: [0, 24], outputRange: [0, 1], extrapolate: 'clamp' }) }}>
            <Fade to="top" />
          </Animated.View>
        </View>
      ) : (
        <View style={{ flex: 1, paddingTop: 8 }}>{body}</View>
      )}
      {footer ? (
        <View onLayout={(e) => setFootH(e.nativeEvent.layout.height)} style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
          {/* Eased fade over the top 32pt, then solid page colour behind the buttons. */}
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 32 }}>
            <Fade to="bottom" />
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', top: 32, left: 0, right: 0, bottom: 0, backgroundColor: c.bg }} />
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

export function Row({ children, gap = 10, style, wrap }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle>; wrap?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>;
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { c } = useStore();
  const s = [{ backgroundColor: c.card, borderRadius: radius.card, padding: 16 }, style];
  if (onPress)
    return (
      <Press onPress={onPress} style={s}>
        {children}
      </Press>
    );
  return <View style={s}>{children}</View>;
}

export function Press({ style, onPress, ...rest }: PressableProps & { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      {...rest}
      onPress={(e) => {
        tap();
        onPress?.(e);
      }}
      style={({ pressed }) => [style as ViewStyle, pressed && { opacity: 0.75, transform: [{ scale: 0.985 }] }]}
    />
  );
}

// ---------- App bar ----------

export function CreditPill({ showPro }: { showPro?: boolean }) {
  const { c, credits, plan } = useStore();
  return (
    <Row gap={8}>
      <Press accessibilityLabel={`${credits} credits`} onPress={() => router.push('/credits')} style={[styles.pill, { backgroundColor: c.card }]}>
        <Image source={img.coin} style={{ width: 20, height: 20 }} />
        <T v="label">{credits}</T>
        {/* Free plan: "Get Pro" upsell. Pro or trial: a quiet "Pro" badge so people can see their plan. */}
        {showPro && plan === 'free' ? (
          <Press hitSlop={10} accessibilityLabel="Get Pro" onPress={() => router.push('/paywall')}>
            <LinearGradient colors={proGradient} {...proGradientDir} style={styles.getPro}>
              <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.proInk }}>Get Pro</Text>
            </LinearGradient>
          </Press>
        ) : showPro ? (
          <LinearGradient colors={proGradient} {...proGradientDir} style={styles.getPro}>
            <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.proInk }}>Pro</Text>
          </LinearGradient>
        ) : null}
      </Press>
    </Row>
  );
}

export function BackButton({ onPress, icon = 'back', onImage }: { onPress?: () => void; icon?: 'back' | 'close'; onImage?: boolean }) {
  const { c } = useStore();
  const go = onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  // Quiet, Apple-style: a plain chevron, or a small soft circle for close.
  if (icon === 'back')
    return (
      <Press accessibilityLabel="Back" hitSlop={12} onPress={go} style={{ width: 32, height: 40, justifyContent: 'center', marginLeft: -6 }}>
        <ChevronLeft size={28} color={onImage ? c.onMedia : c.text} strokeWidth={2} />
      </Press>
    );
  return (
    <Press
      accessibilityLabel="Close"
      hitSlop={12}
      onPress={go}
      style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: onImage ? c.scrimSoft : c.cardAlt }}>
      <X size={16} color={onImage ? c.onMedia : c.textSoft} strokeWidth={2.5} />
    </Press>
  );
}

export function AppBar({
  title,
  back = true,
  credits = true,
  right,
  close,
  onBack,
}: {
  title?: string;
  back?: boolean;
  credits?: boolean;
  right?: React.ReactNode;
  close?: boolean;
  onBack?: () => void;
}) {
  return (
    <Row style={{ paddingHorizontal: pad, height: 52, justifyContent: 'space-between' }}>
      <Row gap={12} style={{ flex: 1 }}>
        {back ? <BackButton icon={close ? 'close' : 'back'} onPress={onBack} /> : null}
        {title ? (
          <T v={back || !credits ? 'h2' : 'h1'} numberOfLines={1} style={{ flex: 1, fontFamily: font.head }}>
            {title}
          </T>
        ) : null}
      </Row>
      {back || !credits ? (
        (right ?? (credits ? <CreditPill /> : null))
      ) : (
        // Tab roots: same top right as Home (credits + profile), with an optional extra action first.
        <Row gap={12}>
          {right}
          <CreditPill />
          <Press accessibilityLabel="Account" hitSlop={4} onPress={() => router.push('/account')}>
            <Image source={img.avatar} style={{ width: 36, height: 36, borderRadius: 18 }} />
          </Press>
        </Row>
      )}
    </Row>
  );
}

export function StepLabel({ step, of, text }: { step: number; of: number; text: string }) {
  const { c } = useStore();
  return (
    <View style={{ gap: space.sm, marginTop: space.sm, marginBottom: -(space.xl - space.md) }}>
      <Row gap={6}>
        {Array.from({ length: of }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? c.primary : c.line }} />
        ))}
      </Row>
      <T v="small" soft>
        Step {step} of {of} · {text}
      </T>
    </View>
  );
}

// ---------- Buttons ----------

export function Btn({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
  small,
  textStyle,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark' | 'white' | 'ink';
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  textStyle?: TextStyle;
}) {
  const { c } = useStore();
  const h = small ? 44 : 58;
  const txt: TextStyle = { fontFamily: font.head, fontSize: small ? 16 : 19, letterSpacing: -0.4 };
  const inner = (color: string) => (
    <Row gap={8} style={{ justifyContent: 'center' }}>
      {icon}
      <Text style={[txt, { color }, textStyle]}>{label}</Text>
    </Row>
  );
  if (variant === 'primary')
    return (
      <Press disabled={disabled} onPress={onPress} style={style}>
        {/* Disabled = solid grey (not see-through), so nothing shows behind it. */}
        <LinearGradient colors={disabled ? [c.line, c.line] : primaryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.btn, { height: h }]}>
          {inner(disabled ? c.textDisabled : c.onPrimary)}
        </LinearGradient>
      </Press>
    );
  const map = {
    secondary: { bg: c.card, fg: c.text, border: c.line },
    white: { bg: c.onMedia, fg: light.text, border: 'transparent' },
    ghost: { bg: 'transparent', fg: c.text, border: 'transparent' },
    danger: { bg: c.dangerFill, fg: light.card, border: 'transparent' },
    dark: { bg: c.inverse, fg: c.onInverse, border: 'transparent' },
    // Always dark, for use on the light Pro gradient in both themes.
    ink: { bg: c.proInk, fg: light.card, border: 'transparent' },
  }[variant];
  // Filled buttons look the same as a disabled primary button when off (a faded red read as pink in dark).
  const solidOff = disabled && (variant === 'danger' || variant === 'dark' || variant === 'ink');
  return (
    <Press
      disabled={disabled}
      onPress={onPress}
      style={[styles.btn, { height: h, backgroundColor: solidOff ? c.line : map.bg, borderWidth: 1, borderColor: solidOff ? c.line : map.border, opacity: disabled && !solidOff ? 0.4 : 1 }, style]}>
      {inner(solidOff ? c.textDisabled : map.fg)}
    </Press>
  );
}

export function TextLink({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) {
  const { c } = useStore();
  return (
    <Press onPress={onPress} hitSlop={8} style={{ alignSelf: 'center', paddingVertical: 6 }}>
      <T v="bodyMed" color={color ?? c.link} center>
        {label}
      </T>
    </Press>
  );
}

// ---------- Choices ----------

// onCard: the chip sits inside a card, so it uses the page colour to stay visible.
export function Chip({ label, selected, onPress, icon, onCard }: { label: string; selected?: boolean; onPress?: () => void; icon?: React.ReactNode; onCard?: boolean }) {
  const { c } = useStore();
  return (
    <Press
      onPress={onPress}
      accessibilityState={{ selected: !!selected }}
      style={[
        styles.chip,
        { backgroundColor: onCard ? c.bg : c.card, borderColor: selected ? c.primaryDark : 'transparent' },
        selected && { borderWidth: 1.5 },
      ]}>
      {icon}
      <T v="label" style={{ fontSize: 16 }}>
        {label}
      </T>
    </Press>
  );
}

export function FilterChip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const { c } = useStore();
  return (
    <Press
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4 }}
      style={[styles.filter, { backgroundColor: selected ? c.primary : c.card, borderColor: selected ? c.primary : c.line }]}>
      <Text style={{ fontFamily: font.bodyMed, fontSize: 15, color: selected ? c.onPrimary : c.text }}>{label}</Text>
    </Press>
  );
}

export function Segmented<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const { c } = useStore();
  return (
    <Row gap={4} style={{ backgroundColor: c.card, borderRadius: 40, padding: 5, alignSelf: 'flex-start', maxWidth: '100%' }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Press key={o.key} hitSlop={{ top: 5, bottom: 5 }} onPress={() => onChange(o.key)} style={{ flexShrink: 1, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 30, backgroundColor: on ? c.primary : 'transparent' }}>
            <Text numberOfLines={1} style={{ fontFamily: font.head, fontSize: 16, color: on ? c.onPrimary : c.textSoft }}>{o.label}</Text>
          </Press>
        );
      })}
    </Row>
  );
}

export function NumberPick({ value, onChange, max = 4 }: { value: number; onChange: (n: number) => void; max?: number }) {
  const { c } = useStore();
  return (
    <Row gap={10}>
      {Array.from({ length: max }).map((_, i) => {
        const n = i + 1;
        const on = n === value;
        return (
          <Press
            key={n}
            accessibilityLabel={`${n}`}
            onPress={() => onChange(n)}
            style={{ width: 44, height: 50, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card, borderWidth: on ? 1.5 : 0, borderColor: c.primaryDark }}>
            <T v="label">{n}</T>
          </Press>
        );
      })}
    </Row>
  );
}

// iOS-style switch on every platform (Android's default switch looks dated).
export function Switcher({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const { c } = useStore();
  const [x] = React.useState(() => new Animated.Value(value ? 1 : 0));
  React.useEffect(() => {
    Animated.spring(x, { toValue: value ? 1 : 0, useNativeDriver: false, bounciness: 4, speed: 18 }).start();
  }, [value, x]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => {
        tap();
        onChange(!value);
      }}>
      <Animated.View
        style={{
          width: 51,
          height: 31,
          borderRadius: 16,
          padding: 2,
          backgroundColor: x.interpolate({ inputRange: [0, 1], outputRange: [c.switchOff, c.switchOn] }),
        }}>
        <Animated.View
          style={{
            width: 27,
            height: 27,
            borderRadius: 14,
            backgroundColor: light.card,
            shadowColor: c.shadow,
            shadowOpacity: 0.15,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }],
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

export function Toggle({ label, sub, value, onChange }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row style={{ justifyContent: 'space-between', gap: 12 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodyMed">{label}</T>
        {sub ? (
          <T v="small" muted>
            {sub}
          </T>
        ) : null}
      </View>
      <Switcher value={value} onChange={onChange} />
    </Row>
  );
}

export function Tile({
  image,
  label,
  selected,
  onPress,
  h = 130,
  badge,
  style,
  a11y,
}: {
  image?: any;
  label?: string;
  a11y?: string; // spoken name when the picture needs no visible label
  selected?: boolean;
  onPress?: () => void;
  h?: number;
  badge?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useStore();
  return (
    <Press onPress={onPress} accessibilityLabel={a11y ?? label} accessibilityState={{ selected: !!selected }} style={[{ flex: 1, height: h, borderRadius: radius.tile, overflow: 'hidden', backgroundColor: c.card, borderWidth: selected ? 3 : 0, borderColor: c.primaryDark }, style]}>
      {image ? <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
      {label ? (
        <LinearGradient colors={['transparent', c.scrim]} style={styles.tileLabel}>
          <Text style={{ color: c.onMedia, fontFamily: font.bodyMed, fontSize: 13 }} numberOfLines={1}>
            {label}
          </Text>
        </LinearGradient>
      ) : null}
      {selected ? (
        <View style={[styles.check, { backgroundColor: c.primaryDark }]}>
          <Check size={14} color={c.onPrimary} strokeWidth={3} />
        </View>
      ) : null}
      {badge}
    </Press>
  );
}

// Lays children out in rows of `cols`.
export function Grid({ children, cols = 3, gap = 8 }: { children: React.ReactNode; cols?: number; gap?: number }) {
  const items = React.Children.toArray(children);
  const rows: React.ReactNode[][] = [];
  items.forEach((it, i) => {
    if (i % cols === 0) rows.push([]);
    rows[rows.length - 1].push(it);
  });
  return (
    <View style={{ gap }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap }}>
          {r}
          {Array.from({ length: cols - r.length }).map((_, k) => (
            <View key={'e' + k} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export function ProBadge({ small, label = 'Pro' }: { small?: boolean; label?: string }) {
  const { c } = useStore();
  return (
    <LinearGradient colors={proGradient} {...proGradientDir} style={{ borderRadius: 12, paddingHorizontal: small ? 7 : 9, paddingVertical: small ? 2 : 3 }}>
      <Text style={{ fontFamily: font.bodySemi, fontSize: 12, color: c.proInk }}>{label}</Text>
    </LinearGradient>
  );
}

export function SectionTitle({ children, right, onPress }: { children: string; right?: React.ReactNode; onPress?: () => void }) {
  const { c } = useStore();
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: space.sm, marginBottom: -(space.xl - space.md) }}>
      <Press onPress={onPress} disabled={!onPress}>
        <Row gap={4}>
          <T v="h2">{children}</T>
          {onPress ? <ChevronRight size={22} color={c.text} /> : null}
        </Row>
      </Press>
      {right}
    </Row>
  );
}

export function Label({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    // Screen gap is 24. Label sits 8 lower (32 from the section above) and pulls its content up to 12.
    <Row style={{ justifyContent: 'space-between', marginTop: space.sm, marginBottom: -(space.xl - space.md) }}>
      <T v="h2" style={{ fontSize: 20, lineHeight: 26 }}>{children}</T>
      {right}
    </Row>
  );
}

// ---------- Product row (same first step for every tool) ----------

// Same product step on every tool. Starts empty when a tool is opened fresh (?fresh=1).
export function ProductRow() {
  const { c, product, hasProduct, setProductId } = useStore();
  const { fresh } = useLocalSearchParams<{ fresh?: string }>();
  React.useEffect(() => {
    if (fresh) setProductId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!hasProduct)
    return (
      <Press
        onPress={() => router.push('/product-picker')}
        style={{ borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, backgroundColor: c.card, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Camera size={24} color={c.text} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="h3">Add your product</T>
          <T v="small" soft>
            Take a photo, pick one, or use a saved product
          </T>
        </View>
        <ChevronRight size={20} color={c.textMuted} />
      </Press>
    );
  return (
    <Card onPress={() => router.push('/product-picker')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10 }}>
      <Image source={product.uri ? { uri: product.uri } : product.image} style={{ width: 60, height: 60, borderRadius: 12, backgroundColor: c.cardAlt }} contentFit="cover" />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="small" muted>
          Product
        </T>
        <T v="h3" numberOfLines={1}>
          {product.name}
        </T>
      </View>
      <T v="bodyMed" color={c.link} style={{ paddingHorizontal: 8 }}>
        Change
      </T>
    </Card>
  );
}

export function SmallBtn({ label, icon, onPress }: { label: string; icon?: React.ReactNode; onPress: () => void }) {
  const { c } = useStore();
  return (
    <Press onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: c.line, borderRadius: 12, paddingHorizontal: 12, height: 44 }}>
      {icon}
      <T v="bodyMed" style={{ fontSize: 15 }}>
        {label}
      </T>
    </Press>
  );
}

// ---------- Lists ----------

export function ListRow({
  icon,
  label,
  sub,
  right,
  onPress,
  danger,
  chevron = true,
}: {
  icon?: React.ReactNode;
  label: string;
  sub?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  chevron?: boolean;
}) {
  const { c } = useStore();
  return (
    <Press onPress={onPress} disabled={!onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: c.line }}>
      {icon}
      <View style={{ flex: 1 }}>
        <T v="label" color={danger ? c.danger : undefined} style={{ fontSize: 18 }}>
          {label}
        </T>
        {sub ? (
          <T v="small" muted>
            {sub}
          </T>
        ) : null}
      </View>
      {right}
      {chevron && onPress ? <ChevronRight size={20} color={c.textSoft} /> : null}
    </Press>
  );
}

export function Steps({ items, active }: { items: string[]; active: number }) {
  const { c } = useStore();
  return (
    <View style={{ gap: 14 }}>
      {items.map((s, i) => {
        const done = i < active;
        const now = i === active;
        return (
          <Row key={s} gap={12}>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: done ? c.primary : 'transparent',
                borderWidth: done ? 0 : 2,
                borderColor: now ? c.primary : c.line,
              }}>
              {done ? <Check size={13} color={c.onPrimary} strokeWidth={3} /> : null}
            </View>
            <T v={now ? 'bodyMed' : 'body'} muted={!done && !now}>
              {s}
            </T>
          </Row>
        );
      })}
    </View>
  );
}

// ---------- Sheet (used by transparent modal routes) ----------

export function Sheet({ children, title, onClose, footer }: { children: React.ReactNode; title?: string; onClose?: () => void; footer?: React.ReactNode }) {
  const { c } = useStore();
  const insets = useSafeAreaInsets();
  const close = onClose ?? (() => router.back());
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Pressable accessibilityLabel="Close" style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={close} />
      <View style={{ backgroundColor: c.bg, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, maxHeight: '90%', paddingBottom: Math.max(insets.bottom, 16) + 4 }}>
        <View style={{ alignItems: 'center', paddingTop: 10 }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: c.line }} />
        </View>
        {title ? (
          <Row style={{ paddingHorizontal: pad, paddingTop: 12, justifyContent: 'space-between' }}>
            <T v="h2" style={{ flex: 1 }}>
              {title}
            </T>
            <Press accessibilityLabel="Close" hitSlop={10} onPress={close} style={[styles.round, { backgroundColor: c.card, width: 36, height: 36 }]}>
              <X size={18} color={c.text} />
            </Press>
          </Row>
        ) : null}
        <ScrollView contentContainerStyle={{ padding: pad, gap: 16 }} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={{ paddingHorizontal: pad, gap: 8 }}>{footer}</View> : null}
      </View>
    </View>
  );
}

export function Placeholder({ h = 160, label, style }: { h?: number; label?: string; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  return (
    <View style={[{ height: h, borderRadius: radius.card, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center', padding: 12 }, style]}>
      {label ? (
        <T v="small" muted center>
          {label}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: pad, paddingTop: 32, gap: 6 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 9, paddingRight: 9, height: 44, borderRadius: 22 },
  getPro: { borderRadius: 15, paddingHorizontal: 10, paddingVertical: 6 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  btn: { borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, height: 46, borderRadius: 23 },
  filter: { paddingHorizontal: 16, height: 38, borderRadius: radius.chip, borderWidth: 1, justifyContent: 'center' },
  tileLabel: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 8, paddingTop: 18, paddingBottom: 7 },
  check: { position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});

// ---------- Logo ----------

// light: always the light-mode logo (e.g. on a white card drawn over a photo).
export function Logo({ height = 34, white, light: forceLight }: { height?: number; white?: boolean; light?: boolean }) {
  const { isDark } = useStore();
  // White version (on photos, as in Figma 1 · Welcome): white tile with a dark R, white "Replix" and "AI".
  const xml = white
    ? logoXml
        .split('fill="white"').join('fill="#1E2F57"')
        .split('url(#paint0_linear_0_39)').join('#FFFFFF')
        .replace(/url\(#paint[123]_linear_0_39\)/g, '#FFFFFF')
        .split('#1E1E1E').join('#FFFFFF')
    : isDark && !forceLight
      ? logoXml.split('#1E1E1E').join(dark.text).replace(/url\(#paint[123]_linear_0_39\)/g, dark.link)
      : logoXml;
  return <SvgXml xml={xml} width={(height * 143) / 36} height={height} />;
}

// ---------- iOS-style grouped settings ----------
export function Group({ title, footer, children }: { title?: string; footer?: string; children: React.ReactNode }) {
  const { c } = useStore();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ gap: 8 }}>
      {title ? (
        <T v="small" muted style={{ paddingHorizontal: 16, textTransform: 'uppercase', letterSpacing: 0.4, fontSize: 13 }}>
          {title}
        </T>
      ) : null}
      <View style={{ backgroundColor: c.card, borderRadius: 14, overflow: 'hidden' }}>
        {items.map((child, i) => (
          <View key={i}>
            {child}
            {i < items.length - 1 ? <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.line, marginLeft: 60 }} /> : null}
          </View>
        ))}
      </View>
      {footer ? (
        <T v="small" muted style={{ paddingHorizontal: 16 }}>
          {footer}
        </T>
      ) : null}
    </View>
  );
}

export function SettingRow({ icon, tint, label, sub, value, onChange }: { icon: any; tint: string; label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { c } = useStore();
  const Icon = icon;
  return (
    <Row gap={12} style={{ paddingHorizontal: 14, paddingVertical: 11, minHeight: 56 }}>
      <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} color={c.onPrimary} strokeWidth={2} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <T v="bodyMed">{label}</T>
        {sub ? (
          <T v="small" muted>
            {sub}
          </T>
        ) : null}
      </View>
      <Switcher value={value} onChange={onChange} />
    </Row>
  );
}

// ---------- Feedback: say() ----------
// Alert.alert does nothing on React Native Web. say() shows the native alert on phones
// and a small toast in the browser, so every tap gives feedback everywhere.
type ToastMsg = { id: number; title: string; message?: string };
type SayButton = { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void };
type ChoiceMsg = { title: string; message?: string; buttons: SayButton[] };
let pushToast: ((m: ToastMsg) => void) | null = null;
let pushChoice: ((m: ChoiceMsg) => void) | null = null;

// Same signature as Alert.alert. Alert is silent on React Native Web, so on web a plain
// message becomes a toast and a message with buttons becomes a small choice box.
export function say(title: string, message?: string, buttons?: SayButton[]) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }
  if (buttons && buttons.length > 1) pushChoice?.({ title, message, buttons });
  else pushToast?.({ id: Date.now(), title, message });
}

export function ChoiceHost() {
  const { c } = useStore();
  const [msg, setMsg] = React.useState<ChoiceMsg | null>(null);
  React.useEffect(() => {
    pushChoice = setMsg;
    return () => {
      pushChoice = null;
    };
  }, []);
  if (!msg) return null;
  const close = (b?: SayButton) => {
    setMsg(null);
    b?.onPress?.();
  };
  return (
    <View style={{ position: 'absolute', inset: 0, backgroundColor: c.overlay, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <Pressable accessibilityLabel="Close" onPress={() => close(msg.buttons.find((b) => b.style === 'cancel'))} style={{ position: 'absolute', inset: 0 }} />
      <View accessibilityRole="alert" style={{ width: '100%', maxWidth: 320, backgroundColor: c.card, borderRadius: 18, padding: 20, gap: 6 }}>
        <Text style={{ fontFamily: font.bodySemi, fontSize: 17, color: c.text, textAlign: 'center' }}>{msg.title}</Text>
        {msg.message ? <Text style={{ fontFamily: font.body, fontSize: 14, color: c.textSoft, textAlign: 'center' }}>{msg.message}</Text> : null}
        <View style={{ gap: 8, marginTop: 12 }}>
          {msg.buttons.map((b) => (
            <Pressable
              key={b.text}
              accessibilityRole="button"
              onPress={() => close(b)}
              style={{ height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: b.style === 'cancel' ? c.cardAlt : b.style === 'destructive' ? c.dangerSoft : c.primary }}>
              <Text style={{ fontFamily: font.bodySemi, fontSize: 15, color: b.style === 'destructive' ? c.danger : b.style === 'cancel' ? c.text : c.onPrimary }}>{b.text}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

export function ToastHost() {
  const { c } = useStore();
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = React.useState<ToastMsg | null>(null);
  const [y] = React.useState(() => new Animated.Value(0));
  React.useEffect(() => {
    pushToast = (m) => {
      setMsg(m);
      y.setValue(0);
      Animated.sequence([
        Animated.timing(y, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(2400),
        Animated.timing(y, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(({ finished }) => finished && setMsg(null));
    };
    return () => {
      pushToast = null;
    };
  }, [y]);
  if (!msg) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: Math.max(insets.bottom, 16) + 24,
        opacity: y,
        transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
        backgroundColor: c.text,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 2,
      }}>
      <Text style={{ fontFamily: font.bodySemi, fontSize: 15, color: c.bg }}>{msg.title}</Text>
      {msg.message ? <Text style={{ fontFamily: font.body, fontSize: 13, color: c.bg, opacity: 0.8 }}>{msg.message}</Text> : null}
    </Animated.View>
  );
}

// ---------- Photo source cards (Figma 4 · Add your product photo, 18 · Start from a photo) ----------
// Two white cards: a viewfinder for "Take photo" and a small fan of photos for "Upload image", each with a pill button.
export function PhotoSourceCards({ onCamera, onLibrary, uploadLabel = 'Upload image', cameraLabel = 'Take photo', images }: { onCamera: () => void; onLibrary: () => void; uploadLabel?: string; cameraLabel?: string; images?: [number, number, number] }) {
  const { c } = useStore();
  const pill = (label: string, icon?: React.ReactNode) => (
    <View style={{ position: 'absolute', bottom: 22, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 0.6, borderColor: c.textDisabled, backgroundColor: c.card, borderRadius: 30, paddingHorizontal: 12, paddingVertical: 5 }}>
      {icon}
      <Text style={{ fontFamily: font.headReg, fontSize: 15, color: c.text }}>{label}</Text>
    </View>
  );
  const fan = [
    { src: images?.[0] ?? require('../assets/figma/photo/fan3.jpg'), style: { left: 0, top: 4, transform: [{ rotate: '-9.8deg' }] } },
    { src: images?.[1] ?? require('../assets/figma/photo/fan1.jpg'), style: { left: 50, top: 6, transform: [{ rotate: '7.6deg' }] } },
    { src: images?.[2] ?? require('../assets/figma/photo/fan2.jpg'), style: { left: 28, top: 5 } },
  ];
  return (
    <Row gap={space.sm}>
      <Press accessibilityLabel={cameraLabel} onPress={onCamera} style={{ flex: 1, height: 160, borderRadius: 10, backgroundColor: c.card }}>
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <SvgXml xml={viewfinderXml} width={36} height={36} color={c.text} />
        </View>
        {pill(cameraLabel)}
      </Press>
      <Press accessibilityLabel={uploadLabel} onPress={onLibrary} style={{ flex: 1, height: 160, borderRadius: 10, backgroundColor: c.card, overflow: 'hidden' }}>
        <View style={{ width: 100, height: 70, alignSelf: 'center', marginTop: 18 }}>
          {fan.map((f, i) => (
            <Image key={i} source={f.src} style={[{ position: 'absolute', width: 47, height: 58, borderRadius: 5 }, f.style]} contentFit="cover" />
          ))}
          <LinearGradient pointerEvents="none" colors={[c.card + '00', c.card]} style={{ position: 'absolute', left: -4, right: -4, top: 28, height: 44 }} />
        </View>
        {pill(uploadLabel, <Upload size={15} color={c.text} />)}
      </Press>
    </Row>
  );
}
