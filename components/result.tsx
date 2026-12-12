import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library/legacy';
import { Linking, Platform, Share } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { say } from '@/components/ui';

// Real files (live mode): to the phone's Photos, or a download in the browser.
// Only http(s) links are saved; sample pictures bundled in the app have none.
async function saveFiles(urls: string[]) {
  if (Platform.OS === 'web') {
    for (const [i, url] of urls.entries()) {
      // The files live on another site, so fetch them first; a plain link would just open them.
      const blob = await (await fetch(url)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `replix-${Date.now()}-${i + 1}.${blob.type.includes('video') ? 'mp4' : 'png'}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    }
    return;
  }
  const perm = await MediaLibrary.requestPermissionsAsync(true);
  if (!perm.granted) {
    say('Allow saving to Photos', 'Replix needs permission to add photos and videos to your library.', [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Linking.openSettings() },
    ]);
    throw new Error('no permission');
  }
  for (const url of urls) {
    const file = await File.downloadFileAsync(url, Paths.cache, { idempotent: true });
    try {
      await MediaLibrary.saveToLibraryAsync(file.uri);
    } finally {
      file.delete();
    }
  }
}

// Save to Photos. After the 2nd save the phone's own rating pop-up would show (67).
// We use only the system prompt, with no "Enjoying Replix?" pre-question (store rules).
// Pass the files' links to really save them; without links (sample mode) it only says so.
export function useSave() {
  const { countSave } = useStore();
  return async (what = 'Saved to Photos', urls?: (string | null | undefined)[]) => {
    const files = (urls ?? []).filter((u): u is string => !!u && /^https?:\/\//.test(u));
    if (files.length) {
      try {
        await saveFiles(files);
      } catch (e) {
        if ((e as Error).message !== 'no permission') say("Couldn't save", e instanceof Error ? e.message : String(e));
        return;
      }
      countSave();
      say(what, Platform.OS === 'web' ? 'Check your downloads.' : undefined);
      return;
    }
    const n = countSave();
    say(what, n === 2 ? 'Next: the phone shows its own "Rate Replix" pop-up here (test build).' : 'In the real app this goes to your camera roll.');
  };
}

export function share(message = 'Made with Replix AI') {
  Share.share({ message }).catch(() => {});
}

// Delete from the Library. Gone from the screen at once; in live mode the server deletes the
// files too (and the list reloads if that fails, so nothing looks deleted that isn't).
export function deleteItems(ids: string[], lv: boolean, removeLocal: (ids: string[]) => void) {
  removeLocal(ids);
  if (!lv) return;
  import('@/lib/api/live').then(({ live }) =>
    live.library.remove(ids).catch(async (e) => {
      say("Couldn't delete", e instanceof Error ? e.message : String(e));
      (await import('@/lib/api/query')).queryClient.invalidateQueries({ queryKey: ['library'] });
    }),
  );
}
