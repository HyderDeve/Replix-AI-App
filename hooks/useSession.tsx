import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { authApi, live, setSignedOutHandler, tokenStore } from "@/lib/api";

type Status = "loading" | "signedIn" | "signedOut";

interface SessionValue {
  status: Status;
  user: authApi.User | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Creates the account. It still has to be verified from the email before the app lets the person in. */
  signUp: (input: authApi.SignupInput) => Promise<string>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<authApi.User | null>(null);

  const endSession = useCallback(() => {
    setUser(null);
    setStatus("signedOut");
  }, []);

  // Restore the saved session on launch, and drop it when the client reports that the refresh token died.
  useEffect(() => {
    setSignedOutHandler(endSession);

    let cancelled = false;
    (async () => {
      if (!(await tokenStore.hasSession())) return endSession();
      try {
        const me = await authApi.getMe();
        if (cancelled) return;
        setUser(me);
        setStatus("signedIn");
      } catch {
        // a rejected session was already cleared by the client
        if (!cancelled) endSession();
      }
    })();

    return () => {
      cancelled = true;
      setSignedOutHandler(null);
    };
  }, [endSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    await authApi.login(email.trim(), password);
    try {
      // an account that was never verified can log in, but /auth/me answers 403: do not keep its tokens
      setUser(await authApi.getMe());
    } catch (error) {
      await tokenStore.clear();
      throw error;
    }
    setStatus("signedIn");
  }, []);

  const signUp = useCallback(async (input: authApi.SignupInput) => (await authApi.signup(input)).message, []);

  const signOut = useCallback(async () => {
    await live.notifications.unregister().catch(() => {});
    try {
      await authApi.logout();
    } catch {
      // the local session is cleared either way
    }
    endSession();
  }, [endSession]);

  const value = useMemo(() => ({ status, user, signIn, signUp, signOut }), [status, user, signIn, signUp, signOut]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}
