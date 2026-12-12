import { Image } from "expo-image";
import { router } from "expo-router";
import {
  ChevronRight,
  Download,
  Pencil,
  RefreshCw,
  Crop,
  Megaphone,
} from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { ReportLink } from "@/components/ReportLink";
import { cost, img } from "@/constants/data";
import { useGenerate } from "@/hooks/useGenerate";
import { useSave } from "@/components/result";
import { BeforeAfter } from "@/components/compare";
import { ResultStates } from "@/components/states";
import { useStore } from "@/hooks/useStore";
import { AppBar, Btn, Card, Press, Row, Screen, T } from "@/components/ui";

function Action({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { c } = useStore();
  return (
    <Press onPress={onPress} style={{ alignItems: "center", gap: 6, flex: 1 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: c.card,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </View>
      <T v="tiny">{label}</T>
    </Press>
  );
}

// 46 · Photoshoot result
export default function PhotoResult() {
  const { devView: stateView, c, job, product } = useStore();
  const save = useSave();
  const generate = useGenerate();
  const n = job?.count ?? 3;
  // Live: the server's photos (signed links). Sample mode: sample pictures.
  const real = job?.outputs?.filter((o) => o.image).map((o) => ({ uri: o.image! }));
  const shots = real?.length ? real : [
    img.firstResult,
    img.recent3,
    img.recent1,
    img.recent4,
    img.sample1,
    img.sample2,
  ].slice(0, Math.max(1, Math.min(n, 6)));
  const [i, setI] = useState(0);
  if (stateView === 'loading' || stateView === 'error') return <ResultStates title="Your photos" />;
  return (
    <Screen
      header={
        <AppBar
          title={`${shots.length} photo${shots.length === 1 ? "" : "s"}`}
          back={false}
          credits={false}
          right={
            <Press onPress={() => router.replace("/(tabs)")}>
              <T v="label" color={c.link}>
                Done
              </T>
            </Press>
          }
        />
      }
      footer={
        <Btn
          label={shots.length > 1 ? `Save all ${shots.length}` : "Save"}
          icon={<Download size={18} color={c.onPrimary} />}
          onPress={() => save(`Saved ${shots.length} photos`, real?.map((r) => r.uri))}
        />
      }
    >
      <BeforeAfter
        key={i}
        before={product.uri ? { uri: product.uri } : product.image}
        after={shots[i]}
        height={420}
      />
      {shots.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >
          {shots.map((s, k) => (
            <Press key={k} onPress={() => setI(k)}>
              <Image
                source={s}
                style={{
                  width: 72,
                  height: 86,
                  borderRadius: 10,
                  borderWidth: i === k ? 3 : 0,
                  borderColor: c.primaryDark,
                }}
              />
            </Press>
          ))}
        </ScrollView>
      ) : null}
      <Row style={{ justifyContent: "space-between" }}>
        <Action
          icon={<Download size={22} color={c.text} />}
          label="Save"
          onPress={() => save(undefined, real ? [real[i]?.uri] : undefined)}
        />
        <Action
          icon={<Pencil size={22} color={c.text} />}
          label="Edit (free)"
          onPress={() => router.push("/result/edit-photo")}
        />
        <Action
          icon={<RefreshCw size={22} color={c.text} />}
          label={`Redo · ${cost.photo}`}
          onPress={() =>
            generate({
              tool: "photoshoot",
              label: "Photoshoot",
              credits: cost.photo,
              count: 1,
            })
          }
        />
        <Action
          icon={<Crop size={22} color={c.text} />}
          label="Resize"
          onPress={() => router.push("/result/edit-photo?tab=Crop")}
        />
      </Row>
      <ReportLink kind="photo" />
      <Card
        onPress={() => router.push("/create/ad")}
        style={{ flexDirection: "row", alignItems: "center", gap: 14 }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            backgroundColor: c.cardAlt,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Megaphone size={22} color={c.text} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="label">Turn this into an ad</T>
          <T v="small" muted>
            Add a headline and offer to this photo
          </T>
        </View>
        <ChevronRight size={20} color={c.textSoft} />
      </Card>
    </Screen>
  );
}
