"use client";

import Link from "next/link";
import { PathwayBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { fmtDate } from "@/lib/format";
import { useStore } from "@/lib/store";

export function EnrollmentFlow() {
  const { store } = useStore();
  const result = store.getOwnResult();
  const enrollment = store.getOwnEnrollment();

  if (!result || result.pathway !== "PREDIABETES_NAVIGATION") {
    return (
      <Card>
        <CardTitle>Enrollment isn&apos;t part of your pathway</CardTitle>
        <p className="mt-2 text-sm text-navy-500">
          The prevention program is offered on the Prediabetes Navigation
          pathway. Your education hub is always available.
        </p>
        <Link href="/participant/education">
          <Button variant="secondary" className="mt-3">
            Go to education hub
          </Button>
        </Link>
      </Card>
    );
  }

  if (enrollment.status === "started" || enrollment.status === "completed") {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-navy-900">
          You&apos;re enrolled 🎉
        </h1>
        <Card>
          <p className="text-sm text-navy-600">
            You joined the prevention program on{" "}
            <strong>{fmtDate(enrollment.startedAt)}</strong>. Daily check-ins
            and short education modules are the heart of it — and your
            navigator is with you the whole way.
          </p>
          <div className="mt-3 flex gap-2">
            <Link href="/participant/checkin">
              <Button>Do today&apos;s check-in</Button>
            </Link>
            <Link href="/participant/education">
              <Button variant="secondary">Browse modules</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (enrollment.status === "declined") {
    return (
      <Card>
        <CardTitle>No pressure — the door stays open</CardTitle>
        <p className="mt-2 text-sm text-navy-500">
          You declined enrollment for now. Education and check-ins remain fully
          available, and you can change your mind any time by messaging your
          navigator.
        </p>
        <Link href="/participant/messages">
          <Button variant="secondary" className="mt-3">
            Message navigator
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold text-navy-900">
          Prevention program
        </h1>
        <PathwayBadge pathway="PREDIABETES_NAVIGATION" />
      </div>

      <Card>
        <CardTitle>What you&apos;d be joining</CardTitle>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-navy-600">
          <li>Weekly, flexible group sessions focused on realistic habits.</li>
          <li>Daily Care Companion check-ins to notice what works for you.</li>
          <li>A named navigator who answers your questions personally.</li>
          <li>Short education modules — never homework, never shame.</li>
        </ul>
        <p className="mt-3 text-sm text-navy-600">
          Programs like this exist because the 5.7–6.4% range is the window
          where support helps most. Joining is free in this demo and entirely
          your choice.
        </p>
      </Card>

      <div className="flex gap-2">
        <Button
          size="lg"
          className="flex-1"
          onClick={() => store.startEnrollment()}
        >
          Enroll me
        </Button>
        <Button
          size="lg"
          variant="secondary"
          className="flex-1"
          onClick={() => store.declineEnrollment()}
        >
          Not right now
        </Button>
      </div>
      <p className="text-xs text-navy-400">
        Declining never affects your access to education, check-ins, or your
        navigator.
      </p>
    </div>
  );
}
