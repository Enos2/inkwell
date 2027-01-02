// Project: Inkwell
// Location: frontend/src/components/AuthProvider.tsx
// Purpose: Keeps track of who is logged in, for the whole website. Any page can
// call useAuth() to get the person (or null), their admin abilities, and the
// login, register and logout actions. The login itself lives in a cookie that
// the backend sets.

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type State = { user: User | null; permissions: string[]; ready: boolean };

type AuthValue = State & {
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    email: string;
    username: string;
    displayName: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({
    user: null,
    permissions: [],
    ready: false,
  });

  const refresh = useCallback(async () => {
    try {
      const data = await api<{ user: User; permissions: string[] }>("/auth/me");
      setState({ user: data.user, permissions: data.permissions, ready: true });
    } catch {
      setState({ user: null, permissions: [], ready: true });
    }
  }, []);

  // Ask the backend who is logged in when the website first opens.
  useEffect(() => {
    let cancelled = false;

    api<{ user: User; permissions: string[] }>("/auth/me")
      .then((data) => {
        if (cancelled) return;
        setState({ user: data.user, permissions: data.permissions, ready: true });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ user: null, permissions: [], ready: true });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      await api("/auth/login", { method: "POST", body: { email, password } });
      await refresh();
    },
    [refresh]
  );

  const register = useCallback(
    async (input: {
      email: string;
      username: string;
      displayName: string;
      password: string;
    }) => {
      await api("/auth/register", { method: "POST", body: input });
      await refresh();
    },
    [refresh]
  );

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      setState({ user: null, permissions: [], ready: true });
    }
  }, []);

  const value = useMemo(
    () => ({ ...state, login, register, logout, refresh }),
    [state, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const never = () => () => {};

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside the AuthProvider");
  }
  // Parts of a page can start up after the login answer has arrived. Until each
  // part has started, it must draw what the server drew: nobody known yet.
  const started = useSyncExternalStore(never, () => true, () => false);
  return started ? value : { ...value, user: null, permissions: [], ready: false };
}

// Location: frontend/src/components/AuthProvider.tsx
// End of file: AuthProvider.tsx
