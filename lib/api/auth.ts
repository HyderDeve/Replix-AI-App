import { request } from "./client";
import { type Infer, boolean, object, string } from "./decode";
import { tokenStore } from "./tokens";

const userDecoder = object({
  id: string,
  username: string,
  email: string,
  first_name: string,
  last_name: string,
  role: string,
  is_verified: boolean,
});

export type User = Infer<typeof userDecoder>;

const messageDecoder = object({ message: string });
export type Message = Infer<typeof messageDecoder>;

const loginDecoder = object({
  access_token: string,
  refresh_token: string,
  user: object({ email: string, user_id: string }),
});

const signupDecoder = object({ message: string, user: userDecoder });

export interface SignupInput {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

/** POST /auth/login. Stores the token pair on success. */
export async function login(email: string, password: string) {
  const res = await request("/auth/login", loginDecoder, { method: "POST", json: { email, password }, auth: false });
  await tokenStore.setTokens(res.access_token, res.refresh_token);
  return res.user;
}

/** POST /auth/signup. The account must be verified from the email before login works. */
export const signup = (input: SignupInput) =>
  request("/auth/signup", signupDecoder, { method: "POST", json: input, auth: false });

/** POST /auth/resend-verification */
export const resendVerification = (email: string) =>
  request("/auth/resend-verification", messageDecoder, { method: "POST", json: { email }, auth: false });

/** POST /auth/password-reset */
export const requestPasswordReset = (email: string) =>
  request("/auth/password-reset", messageDecoder, { method: "POST", json: { email }, auth: false });

/** GET /auth/me */
export const getMe = () => request("/auth/me", userDecoder);

/** PATCH /auth/me */
export const updateMe = (changes: { first_name?: string; last_name?: string }) =>
  request("/auth/me", userDecoder, { method: "PATCH", json: changes });

/** POST /auth/logout. Revokes both tokens on the server, then forgets them on the device. */
export async function logout() {
  const refresh_token = await tokenStore.getRefresh();
  try {
    await request("/auth/logout", messageDecoder, { method: "POST", json: { refresh_token } });
  } finally {
    await tokenStore.clear();
  }
}

// Not exposed on purpose: GET /auth/verify/{token} and POST /auth/password-reset-confirm/{token}
// are opened from the links in the emails (they point at the web domain), and the refresh route is
// handled inside client.ts.
