'use client';

import { useSyncExternalStore } from 'react';

/**
 * Subscribe to both cross-tab and same-tab synthetic 'storage' events.
 */
export function subscribeStorage(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

/**
 * Read a raw localStorage string reactively with SSR-safe null fallback.
 * Returning a primitive string guarantees referential stability for React 19.
 */
export function useStorageSnapshot(key: string): string | null {
  return useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null
  );
}

/**
 * True only after client hydration completes (avoids SSR/CSR mismatch).
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}
