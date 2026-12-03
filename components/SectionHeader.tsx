import {View, Text, Pressable} from 'react-native';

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


export default SectionHeader;