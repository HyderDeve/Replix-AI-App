import "@/global.css"
import { Camera, Megaphone, Palette, Play, Upload } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Card from "@/components/Card";
import ScreenHeader from "@/components/ScreenHeader";
import { BRAND, CREDITS, PLANS, RECENTS, STUDIOS, USER_NAME } from "@/constants/data";
import { colors } from "@/constants/theme";
import useAppTheme from "@/hooks/useAppTheme";

const STUDIO_ICONS = { photo: Camera, ad: Megaphone, video: Play } as const;

const SectionHeader = ({ title, actionLabel, onPress }: SectionHeaderProps) => (
  <View className="flex-row items-center justify-between">
    <Text className="font-sans-bold text-xl text-primary dark:text-[#8fb4ff]">{title}</Text>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${actionLabel}: ${title}`}
      onPress={onPress}
      className="rounded-full border border-border px-3.5 py-1.5 active:opacity-70 dark:border-white/10"
    >
      <Text className="font-sans-semibold text-[13px] text-primary dark:text-[#8fb4ff]">{actionLabel}</Text>
    </Pressable>
  </View>
);

const App = () => {
  const router = useRouter();
  const { background } = useAppTheme();
  const creditsPct = Math.min(100, (CREDITS.used / CREDITS.limit) * 100);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: background }} edges={["top"]}>
      <ScrollView contentContainerClassName="gap-[22px] px-5 pb-40 pt-4" showsVerticalScrollIndicator={false}>
        {/* Header (carries the theme toggle) */}
        <ScreenHeader
          left={
            <>
              <View className="size-11 items-center justify-center rounded-full bg-primary">
                <Text className="font-sans-extrabold text-lg text-on-dark">{USER_NAME.charAt(0)}</Text>
              </View>
              <View>
                <Text className="font-sans-extrabold text-lg text-primary-dark dark:text-[#f3f5fb]">{USER_NAME}</Text>
                <Text className="font-sans text-xs text-muted-foreground dark:text-[#a9b3cc]">{BRAND.name}</Text>
              </View>
            </>
          }
        />

        {/* Credits */}
        <View className="h-44 justify-between rounded-[28px] bg-accent p-5.5">
          <View className="flex-row items-center justify-between">
            <Text className="font-sans-semibold text-[15px] text-primary-dark/70">Credits</Text>
            <Text className="font-sans-semibold text-[15px] text-primary-dark/70">{CREDITS.plan} plan</Text>
          </View>
          <View>
            <View className="flex-row items-end justify-between">
              <Text className="font-sans-extrabold text-[28px] text-primary-dark">
                {CREDITS.used} / {CREDITS.limit}
              </Text>
              <Text className="font-sans-semibold text-[13px] text-primary-dark">Used this month</Text>
            </View>
            <View className="mt-2.5 h-2 rounded-full bg-primary-dark/15">
              <View className="h-2 rounded-full bg-primary-dark" style={{ width: `${creditsPct}%` }} />
            </View>
          </View>
        </View>

        {/* Studios */}
        <View className="gap-3.5">
          <SectionHeader title="Studios" actionLabel="View all" onPress={() => router.push("/dashboard")} />
          <View className="flex-row gap-3">
            {STUDIOS.map((studio) => {
              const Icon = STUDIO_ICONS[studio.id as keyof typeof STUDIO_ICONS] ?? Play;
              return (
                <Pressable
                  key={studio.id}
                  accessibilityRole="button"
                  accessibilityLabel={studio.title}
                  className="flex-1 active:opacity-80"
                >
                  <Card className="p-3">
                    <View className="size-10 items-center justify-center rounded-xl bg-primary-dark">
                      <Icon size={20} color={colors.onDark} />
                    </View>
                    <Text
                      numberOfLines={2}
                      className="mt-3 font-sans-bold text-[14px] text-foreground dark:text-[#f3f5fb]"
                    >
                      {studio.title}
                    </Text>
                  </Card>
                </Pressable>
              );
            })}
          </View>

          {/* Quick actions */}
          <View className="flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Upload a product"
              onPress={() => router.push("/upload")}
              className="flex-1 flex-row items-center gap-2.5 rounded-[20px] bg-primary-dark p-3.5 active:opacity-80"
            >
              <Upload size={22} color={colors.onDark} />
              <View>
                <Text className="font-sans-bold text-sm text-on-dark">Upload</Text>
                <Text className="font-sans text-[11px] text-on-dark-muted">Add a product</Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open Brand DNA"
              onPress={() => router.push("/settings")}
              className="flex-1 flex-row items-center gap-2.5 rounded-[20px] bg-primary-dark p-3.5 active:opacity-80"
            >
              <Palette size={22} color={colors.onDark} />
              <View>
                <Text className="font-sans-bold text-sm text-on-dark">Brand DNA</Text>
                <Text className="font-sans text-[11px] text-on-dark-muted">Your style</Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Recent creations */}
        <View className="gap-3.5">
          <SectionHeader title="Recent creations" actionLabel="View all" onPress={() => router.push("/dashboard")} />
          <View className="gap-2.5">
            {RECENTS.slice(0, 3).map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`${item.type}: ${item.name}`}
                className="flex-row items-center gap-3 rounded-[20px] bg-primary-dark p-3.5 active:opacity-80 dark:border dark:border-white/10"
              >
                <Image source={item.image} style={{ width: 44, height: 44, borderRadius: 12 }} resizeMode="cover" />
                <View className="flex-1">
                  <Text className="font-sans-bold text-[15px] text-on-dark">{item.name}</Text>
                  <Text className="mt-0.5 font-sans text-xs text-on-dark-muted">{item.type} Studio</Text>
                </View>
                <Text className="font-sans-bold text-xs text-on-dark">{item.type}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Plans */}
        <View className="gap-3.5">
          <SectionHeader title="Plans" actionLabel="Pricing" onPress={() => router.push("/pricing")} />
          <View className="flex-row gap-3">
            {PLANS.map((plan) => (
              <Pressable
                key={plan.id}
                accessibilityRole="button"
                accessibilityLabel={`${plan.name} plan`}
                onPress={() => router.push("/pricing")}
                className="flex-1 active:opacity-80"
              >
                <Card className={`p-3 ${plan.popular ? "border-primary-dark bg-primary-dark dark:bg-primary-dark" : ""}`}>
                  <Text
                    className={`font-sans-bold text-[13px] ${plan.popular ? "text-on-dark" : "text-foreground dark:text-[#f3f5fb]"}`}
                  >
                    {plan.name}
                  </Text>
                  <Text
                    className={`mt-1.5 font-sans-extrabold text-xl ${plan.popular ? "text-on-dark" : "text-foreground dark:text-[#f3f5fb]"}`}
                  >
                    {plan.price}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className={`mt-0.5 font-sans text-[11px] ${plan.popular ? "text-on-dark-muted" : "text-muted-foreground dark:text-[#a9b3cc]"}`}
                  >
                    {plan.features[0].split("/")[0]}
                  </Text>
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default App;
