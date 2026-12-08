import type { ApiError } from "@/lib/api";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import useAppTheme from "@/hooks/useAppTheme";

interface QueryStateProps<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  children: (data: T) => ReactNode;
}

/** Loading spinner, error card with Retry, or the content once `data` has arrived. */
export default function QueryState<T>({ data, loading, error, onRetry, children }: QueryStateProps<T>) {
  const { iconColor } = useAppTheme();

  if (data !== null) return <>{children(data)}</>;

  if (loading) {
    return (
      <View className="items-center py-10">
        <ActivityIndicator color={iconColor} />
      </View>
    );
  }

  return (
    <View className="items-center gap-3 rounded-[20px] border border-border p-5 dark:border-white/10">
      <Text className="text-center font-sans text-sm text-foreground dark:text-[#f3f5fb]">
        {error?.message ?? "Something went wrong."}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retry"
        onPress={onRetry}
        className="rounded-full bg-primary-dark px-5 py-2.5 active:opacity-80"
      >
        <Text className="font-sans-bold text-[13px] text-on-dark">Try again</Text>
      </Pressable>
    </View>
  );
}
