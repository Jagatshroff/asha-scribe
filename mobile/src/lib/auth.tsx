import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_SERVER, request } from './api';
import { deleteItem, getItem, setItem } from './storage';
import type { User } from './types';

type Auth = {
  ready: boolean;
  server: string;
  token: string | null;
  user: User | null;
  signIn: (server: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  // Calls the API as the signed-in user; signs out if the session has ended.
  api: <T>(path: string, opts?: { method?: 'GET' | 'POST'; body?: unknown }) => Promise<T>;
};

const AuthContext = createContext<Auth | null>(null);
const TOKEN_KEY = 'asha.token';
const SERVER_KEY = 'asha.server';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [server, setServer] = useState(DEFAULT_SERVER);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const clear = useCallback(async () => {
    setToken(null);
    setUser(null);
    await deleteItem(TOKEN_KEY);
  }, []);

  // Restore a saved session and check it is still valid.
  useEffect(() => {
    (async () => {
      const savedServer = (await getItem(SERVER_KEY)) ?? DEFAULT_SERVER;
      const savedToken = await getItem(TOKEN_KEY);
      setServer(savedServer);
      if (savedToken) {
        try {
          const me = await request<{ user: User }>(savedServer, '/me', { token: savedToken });
          setToken(savedToken);
          setUser(me.user);
        } catch {
          await deleteItem(TOKEN_KEY);
        }
      }
      setReady(true);
    })();
  }, []);

  const signIn = useCallback(async (srv: string, email: string, password: string) => {
    const r = await request<{ token: string; user: User }>(srv, '/auth/login', { body: { email, password } });
    await setItem(TOKEN_KEY, r.token);
    await setItem(SERVER_KEY, srv);
    setServer(srv);
    setToken(r.token);
    setUser(r.user);
  }, []);

  const signOut = useCallback(async () => {
    if (token) await request(server, '/auth/logout', { token, method: 'POST' }).catch(() => {});
    await clear();
  }, [server, token, clear]);

  const api = useCallback(
    async <T,>(path: string, opts: { method?: 'GET' | 'POST'; body?: unknown } = {}) => {
      try {
        return await request<T>(server, path, { ...opts, token });
      } catch (e) {
        // Only a rejected token ends the session, not a call made before one existed.
        if (token && (e as { status?: number }).status === 401) await clear();
        throw e;
      }
    },
    [server, token, clear],
  );

  const value = useMemo(() => ({ ready, server, token, user, signIn, signOut, api }), [ready, server, token, user, signIn, signOut, api]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
