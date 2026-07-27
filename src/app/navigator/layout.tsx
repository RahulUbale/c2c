import type { ReactNode } from "react";
import { RoleGuard } from "@/features/auth/RoleGuard";
import { NavigatorShell } from "@/features/navigator/NavigatorShell";

export default function NavigatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard role="navigator">
      <NavigatorShell>{children}</NavigatorShell>
    </RoleGuard>
  );
}
