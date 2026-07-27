import type { ReactNode } from "react";
import { RoleGuard } from "@/features/auth/RoleGuard";
import { ParticipantShell } from "@/features/participant/ParticipantShell";

export default function ParticipantLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard role="participant">
      <ParticipantShell>{children}</ParticipantShell>
    </RoleGuard>
  );
}
