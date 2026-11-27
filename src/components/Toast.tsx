'use client';

import { useEffect, useSyncExternalStore } from 'react';

// One status message at a time, with an optional undo. Lives outside the
// component that triggered it, because that row may leave the list.
type Toast = { id: number; text: string; actionLabel?: string; onAction?: () => Promise<unknown> | void };

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showToast(t: Omit<Toast, 'id'>) {
  current = { ...t, id: nextId++ };
  emit();
}

function dismiss(id: number) {
  if (current?.id === id) {
    current = null;
    emit();
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function Toaster() {
  const toast = useSyncExternalStore(subscribe, () => current, () => null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dismiss(toast.id), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4 md:bottom-6"
      style={{ bottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px))' }}
    >
      {toast && (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-ink px-4 py-2 text-white shadow-lg">
          <p className="flex-1 font-semibold">{toast.text}</p>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="min-h-12 rounded-lg px-3 font-bold text-[#9fe3c6] underline-offset-2 hover:underline"
              onClick={async () => {
                const action = toast.onAction;
                dismiss(toast.id);
                await action?.();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
