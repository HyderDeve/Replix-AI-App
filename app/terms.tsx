import "@/global.css";
import { Text, View } from "react-native";

import QueryState from "@/components/QueryState";
import SubScreen from "@/components/SubScreen";
import { useApi } from "@/hooks/useApi";
import { aboutApi } from "@/lib/api";

const Terms = () => {
  const { data, loading, error, reload } = useApi(aboutApi.getTerms);

  return (
    <SubScreen title="Terms & privacy">
      <QueryState data={data} loading={loading} error={error} onRetry={reload}>
        {(terms) => (
          <>
            <Text className="font-sans text-xs text-muted-foreground dark:text-[#a9b3cc]">
              Last updated {terms.last_updated}
            </Text>
            {terms.sections.map((section) => (
              <View key={section.title} className="gap-1.5">
                <Text className="font-sans-bold text-base text-primary-dark dark:text-[#f3f5fb]">{section.title}</Text>
                <Text className="font-sans text-[13px] leading-5 text-foreground dark:text-[#d6dcec]">{section.body}</Text>
              </View>
            ))}
            <Text className="font-sans text-xs text-muted-foreground dark:text-[#a9b3cc]">
              Questions? {terms.contact_email}
            </Text>
          </>
        )}
      </QueryState>
    </SubScreen>
  );
};

export default Terms;
