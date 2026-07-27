"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

const TABS = [
  { href: "/participant", label: "Home", icon: "🏠" },
  { href: "/participant/education", label: "Learn", icon: "📖" },
  { href: "/participant/checkin", label: "Check-in", icon: "💬" },
  { href: "/participant/messages", label: "Messages", icon: "✉️" },
  { href: "/participant/profile", label: "Profile", icon: "👤" },
];

export function ParticipantShell({ children }: { children: ReactNode }) {
  const { store } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col">
      <header className="flex items-center justify-between px-4 pt-5 pb-3">
        <Link href="/participant" className="font-bold text-navy-900">
          Connect2Care <span className="text-teal-600">Prevent</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            store.logout();
            router.push("/login");
          }}
          className="text-xs font-medium text-navy-500 hover:text-navy-800"
        >
          Sign out
        </button>
      </header>
      <main className="flex-1 px-4 pb-24">{children}</main>
      <nav
        aria-label="Participant navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-navy-100 bg-white"
      >
        <div className="mx-auto flex max-w-md justify-around py-2">
          {TABS.map((tab) => {
            const active =
              tab.href === "/participant"
                ? pathname === tab.href
                : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium ${
                  active ? "text-teal-700" : "text-navy-400 hover:text-navy-700"
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {tab.icon}
                </span>
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
