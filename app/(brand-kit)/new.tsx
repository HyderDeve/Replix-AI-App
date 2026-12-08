import "@/global.css";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from "react-native";

import SubScreen from "@/components/SubScreen";
import useAppTheme from "@/hooks/useAppTheme";
import { ApiError, brandKitApi } from "@/lib/api";

const inputClass =
  "min-h-12 rounded-2xl border border-border bg-card px-4 font-sans text-[15px] text-foreground dark:border-white/10 dark:bg-[#1b2647] dark:text-[#f3f5fb]";

const NewBrandKit = () => {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);

  const placeholderColor = isDark ? "#6f7ba0" : "#9aa5bd";

  const submit = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
      router.replace("/brand-kit");
    } catch (e) {
      Alert.alert("Couldn't create the brand kit", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  const canCreate = name.trim().length > 0 && !busy;
  const canExtract = website.trim().length >= 3 && !busy;

  return (
    <SubScreen title="New brand kit">
      <View className="gap-3">
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Brand name"
          placeholderTextColor={placeholderColor}
          maxLength={120}
          className={inputClass}
        />
        <TextInput
          value={website}
          onChangeText={setWebsite}
          placeholder="Website (optional)"
          placeholderTextColor={placeholderColor}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          className={inputClass}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Create brand kit"
        disabled={!canCreate}
        onPress={() => submit(() => brandKitApi.createBrandKit({ name: name.trim(), website: website.trim() || undefined }))}
        className={`min-h-12 items-center justify-center rounded-full bg-primary-dark active:opacity-80 ${canCreate ? "" : "opacity-50"}`}
      >
        {busy ? <ActivityIndicator color="#ffffff" /> : <Text className="font-sans-bold text-sm text-on-dark">Create brand kit</Text>}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Build the brand kit from my website"
        disabled={!canExtract}
        onPress={() => submit(() => brandKitApi.extractBrandKit(website))}
        className={`min-h-12 items-center justify-center rounded-full border border-border active:opacity-70 dark:border-white/10 ${canExtract ? "" : "opacity-50"}`}
      >
        <Text className="font-sans-bold text-sm text-primary-dark dark:text-[#f3f5fb]">Build it from my website</Text>
      </Pressable>
      <Text className="text-center font-sans text-xs text-muted-foreground dark:text-[#a9b3cc]">
        We read the colors, fonts and tone of your site to fill the kit in. You can edit it afterwards.
      </Text>
    </SubScreen>
  );
};

export default NewBrandKit;
