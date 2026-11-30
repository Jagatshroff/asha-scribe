import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { DEFAULT_SERVER, request } from './api';
import { getItem, setItem } from './storage';
import type { User } from './types';

// Clerk owns sign-in and the session (stored by Clerk's token cache in the
// phone's secure storage). Every API call carries a fresh Clerk session
// token; the server verifies it and the database maps it to this person.
type Auth = {
  ready: boolean;
  server: string;
  setServer: (s: string) => Promise<void>;
  token: string | null; // non-null when signed in (kept for screens that wait on it)
  user: User | null;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  api: <T>(path: string, opts?: { method?: 'GET' | 'POST'; body?: unknown }) => Promise<T>;
};

const AuthContext = createContext<Auth | null>(null);
const SERVER_KEY = 'asha.server';

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, getToken, signOut: clerkSignOut } = useClerkAuth();
  const [server, setServerState] = useState(DEFAULT_SERVER);
  const [serverLoaded, setServerLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userLoaded, setUserLoaded] = useState(false);

  useEffect(() => {
    getItem(SERVER_KEY).then((s) => {
      if (s) setServerState(s);
      setServerLoaded(true);
    });
  }, []);

  const setServer = useCallback(async (s: string) => {
    setServerState(s);
    await setItem(SERVER_KEY, s);
  }, []);

  const api = useCallback(
    async <T,>(path: string, opts: { method?: 'GET' | 'POST'; body?: unknown } = {}) => {
      const token = await getToken();
      if (!token) throw Object.assign(new Error('Sign in again.'), { status: 401 });
      return request<T>(server, path, { ...opts, token });
    },
    [getToken, server],
  );

  const refreshUser = useCallback(async () => {
    if (!isSignedIn) {
      setUser(null);
      setUserLoaded(true);
      return;
    }
    try {
      const me = await api<{ user: User }>('/me');
      setUser(me.user);
    } catch {
      setUser(null);
    } finally {
      setUserLoaded(true);
    }
  }, [api, isSignedIn]);

  useEffect(() => {
    if (!isLoaded || !serverLoaded) return;
    setUserLoaded(false);
    refreshUser();
  }, [isLoaded, isSignedIn, serverLoaded, refreshUser]);

  const signOut = useCallback(async () => {
    await clerkSignOut();
    setUser(null);
  }, [clerkSignOut]);

  const ready = isLoaded && serverLoaded && userLoaded;
  const value = useMemo(
    () => ({ ready, server, setServer, token: isSignedIn && user ? 'clerk' : null, user, signOut, refreshUser, api }),
    [ready, server, setServer, isSignedIn, user, signOut, refreshUser, api],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
