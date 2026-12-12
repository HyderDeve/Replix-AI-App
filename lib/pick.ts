import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { ensureAiConsent } from '@/lib/compliance/consent';
import { say } from '@/components/ui';

// Opens the camera or the photo library and returns the picked image, or null.
// The web preview has no camera, so it falls back to the file picker.
// selfie: opens the front camera (for faces).
export async function pickPhoto(source: 'camera' | 'library', selfie = false): Promise<string | null> {
  // First upload: explain that photos go to AI services and ask first.
  if (!(await ensureAiConsent())) return null;
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, allowsEditing: false, cameraType: selfie ? ImagePicker.CameraType.front : ImagePicker.CameraType.back };
  if (source === 'camera' && Platform.OS !== 'web') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      say('Camera is off', 'You can turn it on in Settings, or pick a photo from your gallery instead.');
      return null;
    }
    const r = await ImagePicker.launchCameraAsync(opts);
    return r.canceled ? null : r.assets[0].uri;
  }
  const r = await ImagePicker.launchImageLibraryAsync(opts);
  return r.canceled ? null : r.assets[0].uri;
}
