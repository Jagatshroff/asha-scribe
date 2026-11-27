import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAuth } from './auth';
import type { FollowUp } from './types';

// Loads data whenever the screen comes into focus, so counts are current
// after a save on another screen.
export function useLoad<T>(path: string) {
  const { api, token } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    // Wait until the saved session is restored; a request without a token
    // would fail and sign the person out.
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setData(await api<T>(path));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [api, path, token]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { data, error, loading, reload };
}

// Remembers the last completed task so the screen can offer Undo.
export function useUndo(reload: () => void) {
  const { api } = useAuth();
  const [last, setLast] = useState<FollowUp | null>(null);

  const onChanged = useCallback(
    (c: { kind: 'completed' | 'reopened'; item: FollowUp }) => {
      setLast(c.kind === 'completed' ? c.item : null);
      reload();
      if (c.kind === 'completed') setTimeout(() => setLast((cur) => (cur?.id === c.item.id ? null : cur)), 6000);
    },
    [reload],
  );

  const undo = useCallback(async () => {
    if (!last) return;
    const item = last;
    setLast(null);
    await api(`/follow-ups/${item.id}/reopen`, { method: 'POST' }).catch(() => {});
    reload();
  }, [api, last, reload]);

  return { last, onChanged, undo };
}
