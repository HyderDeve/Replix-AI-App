import "@/global.css";
import { useRouter } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";

import Card from "@/components/Card";
import MiniSwitch from "@/components/MiniSwitch";
import QueryState from "@/components/QueryState";
import SubScreen from "@/components/SubScreen";
import { useApi } from "@/hooks/useApi";
import { useSession } from "@/hooks/useSession";
import { ApiError, preferencesApi } from "@/lib/api";

const SWITCHES = [
  { key: "share_usage_data", label: "Share usage data", hint: "Help improve Replix AI with anonymous usage data." },
  { key: "private_library", label: "Private library", hint: "Keep your creations visible only to you." },
  { key: "app_lock_enabled", label: "App lock", hint: "Ask for your device passcode when the app opens." },
] as const;

const Privacy = () => {
  const router = useRouter();
  const { signOut } = useSession();
  const { data, loading, error, reload, mutate } = useApi(preferencesApi.getPreferences);

  const toggle = async (key: (typeof SWITCHES)[number]["key"], value: boolean) => {
    if (!data) return;
    mutate({ ...data, [key]: value }); // optimistic
    try {
      mutate(await preferencesApi.setPrivacy({ [key]: value }));
    } catch (e) {
      mutate(data);
      Alert.alert("Couldn't save", ApiError.from(e).userMessage);
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      "Delete your account?",
      "This permanently deletes your account and all your data. If you have a paid plan, cancel it in Billing first.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete account",
          style: "destructive",
          onPress: async () => {
            try {
              await preferencesApi.deleteAccount();
              await signOut();
              router.replace("/login");
            } catch (e) {
              Alert.alert("Couldn't delete the account", ApiError.from(e).userMessage);
            }
          },
        },
      ],
    );

  return (
    <SubScreen title="Privacy & security">
      <QueryState data={data} loading={loading} error={error} onRetry={reload}>
        {(prefs) => (
          <>
            <Card className="overflow-hidden">
              {SWITCHES.map((item, index) => (
                <View key={item.key}>
                  {index > 0 ? <View className="h-px bg-border dark:bg-white/10" /> : null}
                  <View className="min-h-16 flex-row items-center gap-3 px-4 py-3">
                    <View className="flex-1">
                      <Text className="font-sans-semibold text-sm text-foreground dark:text-[#f3f5fb]">{item.label}</Text>
                      <Text className="mt-0.5 font-sans text-xs text-muted-foreground dark:text-[#a9b3cc]">{item.hint}</Text>
                    </View>
                    <MiniSwitch label={item.label} value={prefs[item.key]} onValueChange={(v) => toggle(item.key, v)} />
                  </View>
                </View>
              ))}
            </Card>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete account"
              onPress={confirmDelete}
              className="min-h-12 items-center justify-center rounded-full border border-destructive active:opacity-70"
            >
              <Text className="font-sans-bold text-sm text-destructive">Delete account</Text>
            </Pressable>
          </>
        )}
      </QueryState>
    </SubScreen>
  );
};

export default Privacy;
