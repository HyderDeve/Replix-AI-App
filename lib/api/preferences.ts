import { request } from "./client";
import { type Infer, boolean, literal, object, string } from "./decode";

const notificationTypes = object({
  video: boolean,
  ready: boolean,
  failed: boolean,
  low: boolean,
  billing: boolean,
  marketing: boolean,
});
export type NotificationTypes = Infer<typeof notificationTypes>;

const preferencesDecoder = object({
  notification_types: notificationTypes,
  language: string,
  notifications_enabled: boolean,
  export_quality: literal("standard", "high", "original"),
  share_usage_data: boolean,
  private_library: boolean,
  app_lock_enabled: boolean,
});
export type Preferences = Infer<typeof preferencesDecoder>;
export type ExportQuality = Preferences["export_quality"];

export interface PrivacyChanges {
  share_usage_data?: boolean;
  private_library?: boolean;
  app_lock_enabled?: boolean;
}

/** The languages the backend accepts (SUPPORTED_LANGUAGES), with their own names. */
export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "pt", label: "Português" },
  { value: "it", label: "Italiano" },
  { value: "ar", label: "العربية" },
  { value: "ur", label: "اردو" },
  { value: "hi", label: "हिन्दी" },
  { value: "tr", label: "Türkçe" },
  { value: "zh", label: "中文" },
  { value: "ja", label: "日本語" },
  { value: "ko", label: "한국어" },
] as const;

export const EXPORT_QUALITIES: { value: ExportQuality; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "high", label: "High" },
  { value: "original", label: "Original" },
];

/** GET /preferences/ */
export const getPreferences = () => request("/preferences/", preferencesDecoder);

/** PATCH /preferences/language */
export const setLanguage = (language: string) =>
  request("/preferences/language", preferencesDecoder, { method: "PATCH", json: { language } });

/** PATCH /preferences/privacy: send only the switches that changed. */
export const setPrivacy = (changes: PrivacyChanges) =>
  request("/preferences/privacy", preferencesDecoder, { method: "PATCH", json: changes });

/** PATCH /preferences/notifications */
export const setNotifications = (notifications_enabled: boolean) =>
  request("/preferences/notifications", preferencesDecoder, { method: "PATCH", json: { notifications_enabled } });

/** PATCH /preferences/notifications: the master switch and/or single types. */
export const setNotificationTypes = (changes: Partial<NotificationTypes> & { notifications_enabled?: boolean }) =>
  request("/preferences/notifications", preferencesDecoder, { method: "PATCH", json: changes });

/** PATCH /preferences/export-quality */
export const setExportQuality = (export_quality: ExportQuality) =>
  request("/preferences/export-quality", preferencesDecoder, { method: "PATCH", json: { export_quality } });

/** DELETE /preferences/account. The backend only accepts the literal confirmation "DELETE". */
export const deleteAccount = () =>
  request("/preferences/account", object({ message: string }), { method: "DELETE", json: { confirm: "DELETE" } });
