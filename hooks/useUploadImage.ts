import { useEffect, useState } from "react";

import { type RemoteImage, type Upload, imageSource } from "@/lib/api/upload";

/**
 * The picture stored for an upload, ready for <Image source={...} />, or null while it loads or when the
 * upload has none (the caller keeps its placeholder).
 */
export function useUploadImage(upload: Upload | null): RemoteImage | null {
  const url = upload?.has_image ? upload.image_url : null;
  const [loaded, setLoaded] = useState<{ url: string; source: RemoteImage } | null>(null);

  useEffect(() => {
    if (!url) return;

    let cancelled = false;
    imageSource(url).then((source) => {
      if (!cancelled && source) setLoaded({ url, source });
    });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return url && loaded?.url === url ? loaded.source : null;
}
