"use client";

// Client-side provider wiring. This is the ONE place that knows the concrete
// DataStore implementation; components and routes import only the interface
// through getStore()/useStore(). Swapping LocalStore for a real backend means
// changing this file only.

import { useSyncExternalStore } from "react";
import type { DataStore } from "@/providers/data/DataStore";
import { LocalStore } from "@/providers/data/LocalStore";

let instance: DataStore | null = null;

// During SSR/prerender, components may hold a store reference but must never
// call methods (RoleGuard and useHydrated gate all reads behind hydration).
// This stub keeps prerendering working while catching accidental server use.
const serverStub = new Proxy({} as DataStore, {
  get(_target, prop) {
    throw new Error(
      `DataStore.${String(prop)} was called during server rendering; the localStorage-backed store is browser-only.`,
    );
  },
});

export function getStore(): DataStore {
  if (typeof window === "undefined") {
    return serverStub;
  }
  if (!instance) {
    instance = new LocalStore(window.localStorage);
  }
  return instance;
}

/**
 * Subscribes the component to store changes. Returns the store plus a version
 * counter that bumps on every write, so reads re-run after mutations.
 */
export function useStore(): { store: DataStore; version: number } {
  const version = useSyncExternalStore(
    (onChange) => getStore().subscribe(onChange),
    () => getStore().getVersion(),
    () => 0,
  );
  return { store: getStore(), version };
}
