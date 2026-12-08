import * as SecureStore from "expo-secure-store";

const ACCESS_KEY = "replix.access_token";
const REFRESH_KEY = "replix.refresh_token";

/**
 * Keeps the JWT pair in the device keychain/keystore. Reads are served from memory after the first
 * load(). Where SecureStore does not exist (web), the tokens live in memory only.
 */
let access: string | null = null;
let refresh: string | null = null;
let loaded: Promise<void> | null = null;

const secureAvailable = () => SecureStore.isAvailableAsync().catch(() => false);

async function persist(key: string, value: string | null) {
  if (!(await secureAvailable())) return;
  if (value === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, value);
}

export const tokenStore = {
  /** Reads the saved tokens once. Safe to call from anywhere, any number of times. */
  load(): Promise<void> {
    loaded ??= (async () => {
      if (!(await secureAvailable())) return;
      [access, refresh] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_KEY),
        SecureStore.getItemAsync(REFRESH_KEY),
      ]);
    })();
    return loaded;
  },

  async getAccess() {
    await this.load();
    return access;
  },

  async getRefresh() {
    await this.load();
    return refresh;
  },

  async hasSession() {
    await this.load();
    return access !== null || refresh !== null;
  },

  async setAccess(token: string) {
    await this.load();
    access = token;
    await persist(ACCESS_KEY, token);
  },

  async setTokens(accessToken: string, refreshToken: string) {
    await this.load();
    access = accessToken;
    refresh = refreshToken;
    await Promise.all([persist(ACCESS_KEY, accessToken), persist(REFRESH_KEY, refreshToken)]);
  },

  async clear() {
    await this.load();
    access = null;
    refresh = null;
    await Promise.all([persist(ACCESS_KEY, null), persist(REFRESH_KEY, null)]);
  },
};
