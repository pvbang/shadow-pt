'use client';

import { useSyncExternalStore } from 'react';

let cachedNowMs: number | null = null;
const listeners = new Set<() => void>();
let intervalId: number | null = null;

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  if (typeof window !== 'undefined' && intervalId === null) {
    cachedNowMs = Date.now();
    intervalId = window.setInterval(() => {
      cachedNowMs = Date.now();
      listeners.forEach((fn) => fn());
    }, 1000);
  }
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getSnapshot(): number | null {
  if (typeof window === 'undefined') return null;
  if (cachedNowMs === null) {
    cachedNowMs = Date.now();
  }
  return cachedNowMs;
}

function getServerSnapshot(): null {
  return null;
}

/**
 * Returns live client timestamp (updated every second) on the browser,
 * and null during SSR & initial hydration pass so React hydration never mismatches.
 */
export function useClientNowMs(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
