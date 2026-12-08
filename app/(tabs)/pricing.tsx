import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlanCard } from "@/components/PlanCard";
import QueryState from "@/components/QueryState";
import ScreenHeader from "@/components/ScreenHeader";
import useAppTheme from "@/hooks/useAppTheme";
import { useApi } from "@/hooks/useApi";
import { ApiError, plansApi } from "@/lib/api";


const Pricing = () => {

  const { background } = useAppTheme();
  const { data, loading, error, reload } = useApi(plansApi.listPlans);
  const [busy, setBusy] = useState(false);

  // POST /plans/select/{slug} answers with a Stripe Checkout url (or the billing portal when the
  // user already has a plan). It opens in the in-app browser; credits refresh when it closes.
  const handleSelectPlan = async (slug: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const checkout = await plansApi.selectPlan(slug);
      if (checkout.checkout_url) await WebBrowser.openBrowserAsync(checkout.checkout_url);
      await reload();
    } catch (e) {
      Alert.alert("Couldn't start checkout", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: background }} edges={["top"]}>
      <ScrollView contentContainerClassName="px-5 pb-40 pt-4" showsVerticalScrollIndicator={false}>
        <ScreenHeader />
        <Text className="mb-6 mt-4 text-2xl font-medium text-primary-dark dark:text-[#f3f5fb]">Pricing Plans</Text>

        <QueryState data={data} loading={loading} error={error} onRetry={reload}>
          {(plans) => (
            <View className="gap-8">
              {plans.filter(plansApi.isPaidPlan).map(plansApi.toUiPlan).map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  onPress={() => handleSelectPlan(plan.id)} />
              ))}
            </View>
          )}
        </QueryState>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Pricing;
