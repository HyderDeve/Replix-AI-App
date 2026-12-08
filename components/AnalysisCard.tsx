import type { uploadApi } from "@/lib/api";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import Card from "@/components/Card";

type Upload = uploadApi.Upload;

const LISTS: { key: keyof uploadApi.ProductAnalysis; label: string }[] = [
  { key: "colors", label: "Colors" },
  { key: "materials", label: "Materials" },
  { key: "visible_text", label: "Text on the product" },
  { key: "claims", label: "Claims" },
  { key: "highlights", label: "Highlights" },
  { key: "insights", label: "Insights" },
  { key: "audiences", label: "Audiences" },
];

const TEXTS: { key: keyof uploadApi.ProductAnalysis; label: string }[] = [
  { key: "selling_angle", label: "Selling angle" },
  { key: "ideal_customer", label: "Ideal customer" },
  { key: "pain_point", label: "Pain point" },
  { key: "customer_need", label: "Customer need" },
  { key: "visual_notes", label: "Visual notes" },
];

/** What the backend stored for an upload / pasted link, and the AI analysis once there is one. */
export default function AnalysisCard({
  upload,
  analyzing,
  onAnalyze,
}: {
  upload: Upload;
  analyzing: boolean;
  onAnalyze: () => void;
}) {
  const analysis = upload.analysis;
  const name = upload.original_filename ?? upload.source_url ?? "Your product";

  return (
    <Card className="gap-3 p-5">
      <Text numberOfLines={1} className="font-sans-bold text-base text-primary-dark dark:text-[#f3f5fb]">
        {analysis?.product_type ?? name}
      </Text>

      {analysis ? (
        <>
          {TEXTS.map(({ key, label }) =>
            analysis[key] ? (
              <View key={key}>
                <Text className="font-sans-semibold text-xs text-muted-foreground dark:text-[#a9b3cc]">{label}</Text>
                <Text className="mt-0.5 font-sans text-[13px] text-foreground dark:text-[#f3f5fb]">
                  {analysis[key] as string}
                </Text>
              </View>
            ) : null,
          )}
          {LISTS.map(({ key, label }) => {
            const items = analysis[key] as string[];
            return items.length ? (
              <View key={key}>
                <Text className="font-sans-semibold text-xs text-muted-foreground dark:text-[#a9b3cc]">{label}</Text>
                <Text className="mt-0.5 font-sans text-[13px] text-foreground dark:text-[#f3f5fb]">
                  {items.join(" · ")}
                </Text>
              </View>
            ) : null;
          })}
        </>
      ) : (
        <>
          <Text className="font-sans text-[13px] text-muted-foreground dark:text-[#a9b3cc]">
            {upload.status === "failed" ? "The last analysis failed. You can try again." : "Saved. Ready to analyze."}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Analyze this image"
            disabled={analyzing}
            onPress={onAnalyze}
            className="min-h-11 items-center justify-center rounded-full bg-primary-dark active:opacity-80"
          >
            {analyzing ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="font-sans-bold text-[13px] text-on-dark">Analyze this image</Text>
            )}
          </Pressable>
        </>
      )}
    </Card>
  );
}
