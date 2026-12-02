"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { authApi, getErrorMessage } from "@/lib/api";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  authError: string;
  retryProfile: () => void;
  setSession: (token: string, user: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const reportProfileError = useCallback((reason: unknown) => {
    setUser(null);
    localStorage.removeItem("streamflix_token");
    localStorage.removeItem("streamflix_user");
    setAuthError(getErrorMessage(reason, "We couldn’t verify your session."));
  }, []);
  const requestProfile = useCallback(() => authApi.profile(), []);
  const retryProfile = useCallback(() => {
    setLoading(true);
    setAuthError("");
    requestProfile().then(setUser).catch(reportProfileError).finally(() => setLoading(false));
  }, [requestProfile, reportProfileError]);
  useEffect(() => {
    if (!localStorage.getItem("streamflix_token")) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }
    requestProfile().then(setUser).catch(reportProfileError).finally(() => setLoading(false));
  }, [requestProfile, reportProfileError]);

  const setSession = useCallback((token: string, nextUser: User) => {
    localStorage.setItem("streamflix_token", token);
    localStorage.setItem("streamflix_user", JSON.stringify(nextUser));
    setAuthError("");
    setUser(nextUser);
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem("streamflix_token");
    localStorage.removeItem("streamflix_user");
    setAuthError("");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, authError, retryProfile, setSession, logout }),
    [user, loading, authError, retryProfile, setSession, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
