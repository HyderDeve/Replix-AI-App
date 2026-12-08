import { Check } from "lucide-react-native";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import useAppTheme from "@/hooks/useAppTheme";

export interface SheetOption<V extends string> {
  value: V;
  label: string;
}

interface OptionSheetProps<V extends string> {
  visible: boolean;
  title: string;
  options: readonly SheetOption<V>[];
  selected?: V;
  onSelect: (value: V) => void;
  onClose: () => void;
}

/** Bottom sheet with a list of choices (export quality, language, photo source...). */
export default function OptionSheet<V extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: OptionSheetProps<V>) {
  const { iconColor } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" className="flex-1 bg-black/40" onPress={onClose} />
      <View className="max-h-[70%] rounded-t-[28px] bg-card px-5 pb-8 pt-5 dark:bg-[#131c36]">
        <Text className="mb-3 font-sans-bold text-lg text-primary-dark dark:text-[#f3f5fb]">{title}</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              onPress={() => {
                onSelect(option.value);
                onClose();
              }}
              className="min-h-12 flex-row items-center justify-between border-b border-border active:opacity-70 dark:border-white/10"
            >
              <Text className="font-sans-semibold text-[15px] text-foreground dark:text-[#f3f5fb]">{option.label}</Text>
              {option.value === selected ? <Check size={18} color={iconColor} /> : null}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}
