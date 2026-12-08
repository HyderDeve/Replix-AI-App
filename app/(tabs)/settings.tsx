import { colors } from "@/constants/theme";
import {
  Bell,
  CirclePlus,
  CircleQuestionMark,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  Moon,
  Star,
} from "lucide-react-native";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Card from "@/components/Card";
import MiniSwitch from "@/components/MiniSwitch";
import SettingsGroup from "@/components/SettingsGroup";
import SettingsRow from "@/components/SettingsRow";
import ThemeToggle from "@/components/ThemeToggle";
import ScreenHeader from "@/components/ScreenHeader";
import Profile from "@/components/Profile";
import ProfileEditModal from "@/components/ProfileEditModal";
import OptionSheet from "@/components/OptionSheet";
import  useAppTheme from "@/hooks/useAppTheme";
import { useApi } from "@/hooks/useApi";
import { useSession } from "@/hooks/useSession";
import { ApiError, brandKitApi, plansApi, preferencesApi } from "@/lib/api";

// Placeholder profile data (swap for real user data later)


const Settings = () => {

  const { isDark, toggleTheme, background } = useAppTheme();
  const { user, signOut } = useSession();
  const { data: subscription } = useApi(plansApi.getSubscription);
  const { data: brand } = useApi(brandKitApi.getActiveBrandKit);
  const { data: prefs, mutate: setPrefs } = useApi(preferencesApi.getPreferences);

  // The backend has no "update profile" route yet, so edits made in the sheet stay on this screen only.
  const [profileEdits, setProfileEdits] = useState<UserProfile | null>(null);
  const profile: UserProfile = profileEdits ?? {
    name: user ? `${user.first_name} ${user.last_name}`.trim() : "",
    email: user?.email ?? "",
  };
  const [isProfileModalVisible, setProfileModalVisible] = useState(false);
  const [sheet, setSheet] = useState<"quality" | "language" | null>(null);

  const planName = subscription?.plan_name ?? "";

  // Every preferences PATCH returns the full, updated preferences.
  const savePreference = async (save: () => Promise<preferencesApi.Preferences>, optimistic?: Partial<preferencesApi.Preferences>) => {
    const before = prefs;
    if (before && optimistic) setPrefs({ ...before, ...optimistic });
    try {
      setPrefs(await save());
    } catch (e) {
      if (before) setPrefs(before);
      Alert.alert("Couldn't save", ApiError.from(e).userMessage);
    }
  };

  const exportQualityLabel = preferencesApi.EXPORT_QUALITIES.find((q) => q.value === prefs?.export_quality)?.label;
  const languageLabel = preferencesApi.LANGUAGES.find((l) => l.value === prefs?.language)?.label;

  
  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: background }}
      edges={["top"]}
    >
      <ScrollView
        contentContainerClassName="gap-[22px] px-5 pb-40 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader />
        {/* Heading */}
        <View>
          <Text className="font-sans-extrabold text-[28px] tracking-tight text-primary-dark dark:text-[#f3f5fb]">
            Settings
          </Text>
          <Text className="mt-1 font-sans text-[13px] text-muted-foreground dark:text-[#a9b3cc]">
            Manage your account, brand and preferences.
          </Text>
        </View>

        {/* Profile */}
        <Profile
          name={profile.name}
          email={profile.email}
          imageUri={profile.imageUri}
          plan={planName}
          onPress={() => setProfileModalVisible(true)}
        />

        {/* Current plan */}
        <View className="flex-row items-center justify-between gap-3 rounded-[20px] border border-transparent bg-primary-dark p-4 dark:border-white/10">
          <View>
            <Text className="font-sans text-xs text-on-dark-muted">Current plan</Text>
            <Text className="mt-0.5 font-sans-bold text-lg text-on-dark">{planName}</Text>
            <View className="mt-1.5 flex-row items-center gap-1.5">
              <View className="size-3.5 rounded-full bg-accent" />
              <Text className="font-sans text-xs text-on-dark-muted">
                {subscription ? `${subscription.credits_used}/${subscription.credits_limit}` : "—"} credits
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Manage plan"
            onPress={() => router.navigate("/pricing")}
            className="min-h-11 justify-center rounded-full bg-accent px-4.5 active:opacity-80"
          >
            <Text className="font-sans-bold text-[13px] text-primary-dark">Manage plan</Text>
          </Pressable>
        </View>

        {/* Appearance */}
        <SettingsGroup title="Appearance">
          <SettingsRow
            icon={Moon}
            label="Dark mode"
            right={<ThemeToggle isDark={isDark} onToggle={toggleTheme} />}
          />
          <SettingsRow
            icon={ImageIcon}
            label="Default export quality"
            value={exportQualityLabel}
            onPress={() => setSheet("quality")}
          />
        </SettingsGroup>

        {/* Brand */}
        <SettingsGroup title="Brand">
          <SettingsRow
            icon={Star}
            label={brand?.name ?? "Brand kit"}
            value={brand?.is_active ? "Active" : undefined}
            onPress={() => router.push("/(brand-kit)")}
          />
          <SettingsRow
            icon={CirclePlus}
            label="Create a new brand kit"
            onPress={() => router.push("/(brand-kit)/new")}
          />
        </SettingsGroup>

        {/* Preferences */}
        <SettingsGroup title="Preferences">
          <SettingsRow
            icon={Bell}
            label="Notifications"
            right={
              <MiniSwitch
                label="Notifications"
                value={prefs?.notifications_enabled ?? false}
                onValueChange={(enabled) =>
                  savePreference(() => preferencesApi.setNotifications(enabled), { notifications_enabled: enabled })
                }
              />
            }
          />
          <SettingsRow
            icon={Globe}
            label="Language"
            value={languageLabel}
            onPress={() => setSheet("language")}
          />
          <SettingsRow
            icon={Lock}
            label="Privacy & security"
            onPress={() => router.push("/privacy")}
          />
        </SettingsGroup>

        {/* Support */}
        <SettingsGroup title="Support">
          <SettingsRow
            icon={CircleQuestionMark}
            label="Help center"
            onPress={() => router.push("/help")}
          />
          <SettingsRow
            icon={FileText}
            label="Terms & privacy policy"
            onPress={() => router.push("/terms")}
          />
        </SettingsGroup>

        {/* Log out */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={signOut}
        >
          <Card className="min-h-13 flex-row items-center justify-center gap-2">
            <LogOut size={18} color={colors.destructive} />
            <Text className="font-sans-bold text-sm text-destructive">Log out</Text>
          </Card>
        </Pressable>

        <Text className="text-center font-sans text-[11px] text-muted-foreground dark:text-[#a9b3cc]">
          Replix AI · v1.0.0
        </Text>
      </ScrollView>

      <ProfileEditModal
        visible={isProfileModalVisible}
        profile={profile}
        onClose={() => setProfileModalVisible(false)}
        onSave={setProfileEdits}
      />

      <OptionSheet
        visible={sheet === "quality"}
        title="Default export quality"
        options={preferencesApi.EXPORT_QUALITIES}
        selected={prefs?.export_quality}
        onSelect={(quality) => savePreference(() => preferencesApi.setExportQuality(quality), { export_quality: quality })}
        onClose={() => setSheet(null)}
      />
      <OptionSheet
        visible={sheet === "language"}
        title="Language"
        options={preferencesApi.LANGUAGES}
        selected={prefs?.language}
        onSelect={(language) => savePreference(() => preferencesApi.setLanguage(language), { language })}
        onClose={() => setSheet(null)}
      />
    </SafeAreaView>
  );
};

export default Settings;