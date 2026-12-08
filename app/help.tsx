import "@/global.css";
import { Linking, Pressable, Text, View } from "react-native";

import Card from "@/components/Card";
import QueryState from "@/components/QueryState";
import SubScreen from "@/components/SubScreen";
import { useApi } from "@/hooks/useApi";
import { aboutApi } from "@/lib/api";

const Help = () => {
  const { data, loading, error, reload } = useApi(aboutApi.getHelp);

  return (
    <SubScreen title="Help center">
      <QueryState data={data} loading={loading} error={error} onRetry={reload}>
        {(help) => {
          const categories = [...new Set(help.faqs.map((faq) => faq.category))];
          return (
            <>
              {categories.map((category) => (
                <View key={category} className="gap-2.5">
                  <Text className="font-sans-bold text-lg text-primary dark:text-[#8fb4ff]">{category}</Text>
                  {help.faqs
                    .filter((faq) => faq.category === category)
                    .map((faq) => (
                      <Card key={faq.question} className="gap-1.5 p-4">
                        <Text className="font-sans-bold text-[14px] text-foreground dark:text-[#f3f5fb]">{faq.question}</Text>
                        <Text className="font-sans text-[13px] text-muted-foreground dark:text-[#a9b3cc]">{faq.answer}</Text>
                      </Card>
                    ))}
                </View>
              ))}
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Email support"
                onPress={() => Linking.openURL(`mailto:${help.support_email}`)}
                className="items-center rounded-full bg-primary-dark py-3.5 active:opacity-80"
              >
                <Text className="font-sans-bold text-sm text-on-dark">Email {help.support_email}</Text>
              </Pressable>
            </>
          );
        }}
      </QueryState>
    </SubScreen>
  );
};

export default Help;
