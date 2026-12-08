import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { authApi, setSignedOutHandler, tokenStore } from "@/lib/api";

type Status = "loading" | "signedIn" | "signedOut";

interface SessionValue {
  status: Status;
  user: authApi.User | null;
  signIn: (email: string, password: string) => Promise<void>;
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
        // offline at launch keeps the tokens; a rejected session was already cleared by the client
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
    setUser(await authApi.getMe());
    setStatus("signedIn");
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // the local session is cleared either way
    }
    endSession();
  }, [endSession]);

  const value = useMemo(() => ({ status, user, signIn, signOut }), [status, user, signIn, signOut]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}
