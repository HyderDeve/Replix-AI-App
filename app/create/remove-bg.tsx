import { Image } from "expo-image";
import { router } from "expo-router";
import { Check, Download } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { live } from "@/lib/api/live";
import { ServerError } from "@/lib/api/types";
import { cost } from "@/constants/data";
import { useSave } from "@/components/result";
import { CreditsNotice } from "@/components/states";
import { useStore } from "@/hooks/useStore";
import { AppBar, Btn, Card, ProductRow, Row, Screen, Segmented, say, T } from "@/components/ui";

// 70 · Remove background (1 credit). Shows the result right away (it takes ~2 seconds).
export default function RemoveBg() {
  const { c, product, spend, credits, hasProduct, isLive } = useStore();
  const [done, setDone] = useState(false);
  // Live: the server makes the PNG (fal background removal) and takes the credit.
  const [cut, setCut] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = useSave();
  const [view, setView] = useState<"before" | "after">("after");
  const run = async () => {
    if (isLive("jobs")) {
      setBusy(true);
      try {
        setCut((await live.jobs.cutout(product.id)).imageUrl);
        setDone(true);
      } catch (e) {
        if (e instanceof ServerError && e.code === "no_credits") router.push(`/no-credits?need=${cost.removeBg}`);
        else say("Couldn't remove the background", e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (credits < cost.removeBg)
      return router.push(`/no-credits?need=${cost.removeBg}`);
    spend(cost.removeBg);
    setDone(true);
  };
  return (
    <Screen
      header={<AppBar title="Remove background" />}
      footer={
        done ? (
          <>
            <Btn
              label="Save PNG"
              icon={<Download size={18} color={c.onPrimary} />}
              onPress={() =>
                cut ? save("Saved to Photos", [cut]) : say("Saved to Photos", "PNG with a clear background.")
              }
            />
            <Btn
              label="Make a photoshoot with it"
              variant="secondary"
              small
              onPress={() => router.replace("/create/photoshoot?keep=1")}
            />
          </>
        ) : (
          <Btn
            label={
              !hasProduct
                ? "Add your product"
                : busy
                  ? "Removing the background…"
                  : `Remove background · ${cost.removeBg} credit`
            }
            disabled={busy}
            onPress={hasProduct ? run : () => router.push("/product-picker")}
          />
        )
      }
    >
      {!done ? <ProductRow /> : null}
      {!done ? <CreditsNotice /> : null}
      {done ? (
        <Segmented
          options={[
            { key: "before", label: "Original" },
            { key: "after", label: "No background" },
          ]}
          value={view}
          onChange={setView}
        />
      ) : null}
      {hasProduct ? (
        <View
          style={{
            height: 360,
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: done && view === "after" ? c.cutoutBg : c.cardAlt,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {done && view === "after" ? (
            <View
              style={{
                position: "absolute",
                inset: 0,
                flexDirection: "row",
                flexWrap: "wrap",
                opacity: 0.08,
              }}
            >
              {Array.from({ length: 120 }).map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor:
                      (i + Math.floor(i / 15)) % 2 ? c.checker[1] : c.checker[0],
                  }}
                />
              ))}
            </View>
          ) : null}
          <Image
            source={cut && view === "after" ? { uri: cut } : product.uri ? { uri: product.uri } : product.image}
            style={{ width: "70%", height: "80%" }}
            contentFit="contain"
          />
        </View>
      ) : null}
      {done ? (
        <Card style={{ gap: 8 }}>
          <T v="label">Photo check</T>
          {["Sharp", "Whole product in frame"].map((s) => (
            <Row key={s} gap={8}>
              <Check size={16} color={c.success} strokeWidth={3} />
              <T v="small">{s}</T>
            </Row>
          ))}
          <T v="small" muted>
            Background removed · 1 credit used.
          </T>
        </Card>
      ) : (
        <T v="small" muted center>
          You get a PNG with a clear background, ready for any store.
        </T>
      )}
    </Screen>
  );
}
