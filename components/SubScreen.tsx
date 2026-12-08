import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import useAppTheme from "@/hooks/useAppTheme";

/** Scrollable page with a back button and title, for screens that sit outside the tab bar. */
export default function SubScreen({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  const { background, iconColor } = useAppTheme();

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: background }} edges={["top", "bottom"]}>
      <ScrollView contentContainerClassName="gap-5 px-5 pb-16 pt-4" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/settings"))}
            className="size-10 items-center justify-center rounded-full active:opacity-70"
          >
            <ChevronLeft size={24} color={iconColor} />
          </Pressable>
          <Text className="flex-1 font-sans-extrabold text-[24px] text-primary-dark dark:text-[#f3f5fb]">{title}</Text>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
