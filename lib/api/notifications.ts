import { request } from "./client";
import { object, string } from "./decode";

const message = object({ message: string });

/** POST /notifications/token */
export const registerToken = (token: string, platform: "ios" | "android") =>
  request("/notifications/token", message, { method: "POST", json: { token, platform } });

/** DELETE /notifications/token */
export const removeToken = (token: string) =>
  request(`/notifications/token?token=${encodeURIComponent(token)}`, message, { method: "DELETE" });
