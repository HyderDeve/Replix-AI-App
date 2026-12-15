import * as Clipboard from "expo-clipboard";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UploadBox, UrlBox } from "@/components/Upload";
import AnalysisCard from "@/components/AnalysisCard";
import OptionSheet from "@/components/OptionSheet";
import { icons } from "@/constants/icons";
import { useBottomTabBarHeight } from "expo-router/tabs";
import ScreenHeader from "@/components/ScreenHeader";
import  useAppTheme  from "@/hooks/useAppTheme";
import { useUploadImage } from "@/hooks/useUploadImage";
import { ApiError, UPLOAD_MAX_MB, uploadApi } from "@/lib/api";

type ImageSource = "gallery" | "camera";

const SOURCES: { value: ImageSource; label: string }[] = [
  { value: "gallery", label: "Photo library" },
  { value: "camera", label: "Take a photo" },
];

const extensionToMime: Record<string, string> = { png: "image/png", webp: "image/webp" };

const toPickedImage = (asset: ImagePicker.ImagePickerAsset): uploadApi.PickedImage => {
  const ext = asset.uri.split(".").pop()?.toLowerCase().split("?")[0] ?? "jpg";
  const mimeType = asset.mimeType ?? extensionToMime[ext] ?? "image/jpeg";
  return { uri: asset.uri, mimeType, name: asset.fileName ?? `upload.${mimeType.split("/")[1] ?? "jpg"}` };
};

const Upload = () => {

  const [url, setUrl] = useState("");
  const [pasted, setPasted] = useState<uploadApi.Upload | null>(null); // the link the backend holds
  const [result, setResult] = useState<uploadApi.Upload | null>(null); // what the card shows
  const [busy, setBusy] = useState(false);
  const [sourceSheet, setSourceSheet] = useState(false);
  // the pictures the server holds for the two cards: the latest image upload and the latest analyzed link
  const [imageUpload, setImageUpload] = useState<uploadApi.Upload | null>(null);
  const [linkUpload, setLinkUpload] = useState<uploadApi.Upload | null>(null);
  const imagePicture = useUploadImage(imageUpload);
  const linkPicture = useUploadImage(linkUpload);
  const { background } = useAppTheme();
  const tabBarHeight = useBottomTabBarHeight();

  // GET /upload/: fill the cards from the database whenever the tab opens, so they survive app and server restarts
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      (async () => {
        try {
          const [images, links] = await Promise.all([
            uploadApi.listUploads({ kind: "image", hasImage: true, limit: 1 }),
            uploadApi.listUploads({ kind: "link", hasImage: true, limit: 1 }),
          ]);
          if (cancelled) return;
          setImageUpload(images[0] ?? null);
          setLinkUpload(links[0] ?? null);
        } catch {
          // the cards keep their placeholders
        }
      })();

      return () => {
        cancelled = true;
      };
    }, []),
  );

  const guard = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await work();
    } catch (e) {
      Alert.alert("Something went wrong", ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  // POST /upload/pick-image
  const pickImage = (source: ImageSource) =>
    guard(async () => {
      if (source === "camera") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) return Alert.alert("Camera access needed", "Allow camera access in Settings to take a photo.");
      }
      const launch = source === "camera" ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const picked = await launch({ mediaTypes: ["images"], quality: 0.8 });
      const asset = picked.canceled ? null : picked.assets[0];
      if (!asset) return;
      const stored = await uploadApi.pickImage(toPickedImage(asset), { source });
      setResult(stored);
      setImageUpload(stored);
    });

  // POST /upload/paste
  const handlePaste = () =>
    guard(async () => {
      const text = (await Clipboard.getStringAsync()).trim();
      if (!text) return Alert.alert("Nothing to paste", "Copy a product link first.");
      setUrl(text);
      const stored = await uploadApi.pasteLink(text);
      setPasted(stored);
      setResult(stored);
    });

  // POST /upload/analyze: for an uploaded image, or for the link in the box (stored first when it changed)
  const analyze = (upload?: uploadApi.Upload) =>
    guard(async () => {
      let target = upload;
      if (!target) {
        const link = url.trim();
        if (!link) return Alert.alert("Add a link", "Paste or type a product link to analyze.");
        target = pasted?.source_url === link ? pasted : await uploadApi.pasteLink(link);
        setPasted(target);
      }
      const analyzed = await uploadApi.analyze(target.id);
      setResult(analyzed);
      if (analyzed.has_image) (analyzed.source === "link" ? setLinkUpload : setImageUpload)(analyzed); // a link gets its picture when analyzed
    });

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: background }} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap: 24,                      // space between the two cards
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: tabBarHeight + 60, // space under the last card
        }}
      >
        <ScreenHeader />
        <UploadBox
          image={imagePicture ?? require("@/assets/images/product.png")}
          icon={icons.upload}
          subtitle={`Use JPG, PNG, or WEBP (max ${UPLOAD_MAX_MB} MB).`}
          onPress={() => setSourceSheet(true)}
        />
        <UrlBox
          image={linkPicture ?? require("@/assets/images/link.png")}
          value={url}
          onChangeText={setUrl}
          onPaste={handlePaste}
          onAnalyze={() => analyze()}
        />
        {result ? <AnalysisCard upload={result} analyzing={busy} onAnalyze={() => analyze(result)} /> : null}
      </ScrollView>

      <OptionSheet
        visible={sourceSheet}
        title="Add a product image"
        options={SOURCES}
        onSelect={pickImage}
        onClose={() => setSourceSheet(false)}
      />
    </SafeAreaView>
  );
};

export default Upload;
