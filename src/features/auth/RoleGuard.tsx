"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import type { Role } from "@/core/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

/**
 * Client-side route gate. This only handles navigation UX — the real access
 * rules live in the DataStore, which rejects out-of-role calls regardless of
 * what route is on screen.
 */
export function RoleGuard({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const { store, version } = useStore();
  const router = useRouter();
  const hydrated = useHydrated();

  const session = hydrated ? store.getSession() : null;
  const authorized = session !== null && session.role === role;

  useEffect(() => {
    if (hydrated && !authorized) {
      router.replace("/login");
    }
  }, [hydrated, authorized, router, version]);

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-navy-500">
        Loading…
      </div>
    );
  }
  return <>{children}</>;
}
