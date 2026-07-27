"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/navigator", label: "Dashboard" },
  { href: "/navigator/cohort", label: "Cohort" },
  { href: "/navigator/results", label: "Result Entry" },
  { href: "/navigator/export", label: "Export" },
];

export function NavigatorShell({ children }: { children: ReactNode }) {
  const { store } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-navy-100 bg-navy-900 text-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-8">
            <Link href="/navigator" className="font-bold">
              Connect2Care <span className="text-teal-300">Prevent</span>
              <span className="ml-2 rounded bg-navy-700 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-navy-100">
                Navigator
              </span>
            </Link>
            <nav aria-label="Navigator navigation" className="flex gap-1">
              {NAV.map((item) => {
                const active =
                  item.href === "/navigator"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-1.5 text-sm ${
                      active
                        ? "bg-navy-700 font-medium text-white"
                        : "text-navy-200 hover:bg-navy-800 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            onClick={() => {
              store.logout();
              router.push("/login");
            }}
            className="text-xs font-medium text-navy-200 hover:text-white"
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-6">
        {children}
      </main>
    </div>
  );
}
