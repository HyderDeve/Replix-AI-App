import "@/global.css";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

import Card from "@/components/Card";
import QueryState from "@/components/QueryState";
import SubScreen from "@/components/SubScreen";
import { useApi } from "@/hooks/useApi";
import { ApiError, brandKitApi } from "@/lib/api";

const Field = ({ label, value }: { label: string; value?: string | string[] | null }) => {
  const text = Array.isArray(value) ? value.join(", ") : value;
  if (!text) return null;
  return (
    <View>
      <Text className="font-sans-semibold text-xs text-muted-foreground dark:text-[#a9b3cc]">{label}</Text>
      <Text className="mt-0.5 font-sans text-[13px] text-foreground dark:text-[#f3f5fb]">{text}</Text>
    </View>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className="gap-2.5 p-4">
    <Text className="font-sans-bold text-[15px] text-primary dark:text-[#8fb4ff]">{title}</Text>
    {children}
  </Card>
);

const BrandKitScreen = () => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // one screen, both calls: the open kit and the full list (to switch between kits)
  const fetchAll = useCallback(async () => {
    const [kits, active] = await Promise.all([brandKitApi.listBrandKits(), brandKitApi.getActiveBrandKit()]);
    return { kits, active };
  }, []);
  const { data, loading, error, reload } = useApi(fetchAll);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
      await reload();
    } catch (e) {
      Alert.alert("Something went wrong", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = (name: string) =>
    Alert.alert(`Delete "${name}"?`, "This brand kit will be removed.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => run(brandKitApi.deleteActiveBrandKit) },
    ]);

  return (
    <SubScreen title="Brand kit">
      <QueryState data={data} loading={loading} error={error} onRetry={reload}>
        {({ kits, active }) => (
          <>
            {active ? (
              <>
                <Text className="font-sans-extrabold text-xl text-primary-dark dark:text-[#f3f5fb]">{active.name}</Text>
                <Field label="Website" value={active.website} />

                <Section title="Logos & watermarks">
                  <Field label="Assets" value={`${active.logos_watermarks.length} added`} />
                </Section>
                <Section title="Color palette">
                  <Field label="Primary" value={active.color_palette.primary} />
                  <Field label="Secondary" value={active.color_palette.secondary} />
                  <Field label="Accent" value={active.color_palette.accent} />
                  <Field label="Background" value={active.color_palette.background} />
                  <Field label="Text" value={active.color_palette.text} />
                  <Field label="More" value={active.color_palette.extras} />
                </Section>
                <Section title="Typography">
                  <Field label="Headings" value={active.typography.heading_font} />
                  <Field label="Body" value={active.typography.body_font} />
                  <Field label="Captions" value={active.typography.caption_font} />
                  <Field label="Caption case" value={active.typography.caption_case} />
                </Section>
                <Section title="Product photos & packaging">
                  <Field label="References" value={`${active.product_references.length} added`} />
                </Section>
                <Section title="Visual & audio style">
                  <Field label="Mood" value={active.visual_audio_style.visual_mood} />
                  <Field label="Photography" value={active.visual_audio_style.photography_style} />
                  <Field label="Lighting" value={active.visual_audio_style.lighting} />
                  <Field label="Music" value={active.visual_audio_style.music_mood} />
                  <Field label="Voiceover" value={active.visual_audio_style.voiceover_style} />
                </Section>
                <Section title="Tone of voice">
                  <Field label="Tags" value={active.tone_of_voice.tone_tags} />
                  <Field label="Tone" value={active.tone_of_voice.tone} />
                  <Field label="Audience" value={active.tone_of_voice.audience} />
                  <Field label="Do" value={active.tone_of_voice.dos} />
                  <Field label="Don't" value={active.tone_of_voice.donts} />
                  <Field label="Banned words" value={active.tone_of_voice.banned_words} />
                  <Field label="Usage rules" value={active.tone_of_voice.usage_rules} />
                </Section>
              </>
            ) : (
              <Text className="font-sans text-sm text-muted-foreground dark:text-[#a9b3cc]">
                You do not have a brand kit yet. Create one to keep your style consistent.
              </Text>
            )}

            {kits.length > 1 ? (
              <Section title="Your kits">
                {kits.map((kit) => (
                  <Pressable
                    key={kit.id}
                    accessibilityRole="button"
                    accessibilityLabel={kit.is_active ? `${kit.name}, active` : `Make ${kit.name} active`}
                    disabled={busy || kit.is_active}
                    onPress={() => run(() => brandKitApi.activateBrandKit(kit.id))}
                    className="min-h-10 flex-row items-center justify-between active:opacity-70"
                  >
                    <Text className="font-sans-semibold text-sm text-foreground dark:text-[#f3f5fb]">{kit.name}</Text>
                    <Text className="font-sans text-xs text-muted-foreground dark:text-[#a9b3cc]">
                      {kit.is_active ? "Active" : "Make active"}
                    </Text>
                  </Pressable>
                ))}
              </Section>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create a new brand kit"
              onPress={() => router.push("/brand-kit/new")}
              className="min-h-12 items-center justify-center rounded-full bg-primary-dark active:opacity-80"
            >
              <Text className="font-sans-bold text-sm text-on-dark">Create a new brand kit</Text>
            </Pressable>

            {active ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete this brand kit"
                disabled={busy}
                onPress={() => confirmDelete(active.name)}
                className="min-h-12 items-center justify-center rounded-full border border-destructive active:opacity-70"
              >
                <Text className="font-sans-bold text-sm text-destructive">Delete this kit</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </QueryState>
    </SubScreen>
  );
};

export default BrandKitScreen;
