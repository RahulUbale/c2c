"use client";

import Link from "next/link";
import { Badge, PathwayBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { EDUCATION_MODULES } from "@/providers/data/content";
import { fmtRelativeDays } from "@/lib/format";
import { useStore } from "@/lib/store";

// The dashboard is a state machine over the participant's journey. Each stage
// surfaces exactly one primary "next action".
type Stage =
  | "onboarding"
  | "schedule"
  | "appointment_scheduled"
  | "result_processing"
  | "result_available"
  | "enrollment_offered"
  | "enrolled"
  | "clinical_followup"
  | "foundational";

const STAGE_ORDER = [
  "Consent",
  "Screening",
  "Result",
  "Pathway",
  "Ongoing support",
];

export function Dashboard() {
  const { store } = useStore();
  const participant = store.getOwnParticipant();
  const appointment = store.getOwnAppointment();
  const result = store.getOwnResult();
  const enrollment = store.getOwnEnrollment();
  const checkins = store.listCheckins();
  const messages = store.listMessages();
  const progress = store.listOwnEducationProgress();

  const stage: Stage = !participant.onboardingComplete
    ? "onboarding"
    : !appointment && !result
      ? "schedule"
      : !result && appointment?.status === "scheduled"
        ? "appointment_scheduled"
        : !result
          ? "result_processing"
          : !result.viewedAt
            ? "result_available"
            : result.pathway === "CLINICAL_REFERRAL"
              ? "clinical_followup"
              : result.pathway === "PREDIABETES_NAVIGATION"
                ? enrollment.status === "started" || enrollment.status === "completed"
                  ? "enrolled"
                  : "enrollment_offered"
                : "foundational";

  const stepIndex =
    stage === "onboarding"
      ? 0
      : stage === "schedule" || stage === "appointment_scheduled"
        ? 1
        : stage === "result_processing" || stage === "result_available"
          ? 2
          : stage === "enrollment_offered" || stage === "clinical_followup"
            ? 3
            : 4;

  const completedModules = progress.filter((p) => p.completed).length;
  const lastCheckin = checkins.at(-1);
  const recentMessages = messages.slice(-2).reverse();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">
          Hi, {participant.preferredName}
        </h1>
        <p className="text-sm text-navy-500">
          Here is where you are on your journey.
        </p>
      </div>

      <ol
        aria-label="Journey progress"
        className="flex items-center gap-1 text-[10px] text-navy-400"
      >
        {STAGE_ORDER.map((label, i) => (
          <li key={label} className="flex flex-1 flex-col items-center gap-1">
            <span
              aria-hidden="true"
              className={`h-1.5 w-full rounded-full ${
                i <= stepIndex ? "bg-teal-500" : "bg-navy-100"
              }`}
            />
            <span className={i <= stepIndex ? "font-medium text-teal-700" : ""}>
              {label}
            </span>
          </li>
        ))}
      </ol>

      <NextActionCard stage={stage} />

      {stage !== "onboarding" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="text-xs text-navy-500">Education</p>
              <p className="mt-1 text-lg font-semibold text-navy-900">
                {completedModules}/{EDUCATION_MODULES.length} modules
              </p>
              <Link
                href="/participant/education"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                Keep learning →
              </Link>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-navy-500">Check-ins</p>
              <p className="mt-1 text-lg font-semibold text-navy-900">
                {checkins.length} total
              </p>
              <p className="text-xs text-navy-500">
                {lastCheckin
                  ? `Last: ${fmtRelativeDays(lastCheckin.date)}`
                  : "None yet"}
              </p>
            </Card>
          </div>

          <Card>
            <div className="flex items-center justify-between">
              <CardTitle>Daily check-in</CardTitle>
              {lastCheckin && (
                <Badge tone="teal">{fmtRelativeDays(lastCheckin.date)}</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-navy-500">
              Tell your Care Companion about meals, movement, and what made
              healthy choices easier or harder today.
            </p>
            <Link href="/participant/checkin">
              <Button className="mt-3 w-full">Start today&apos;s check-in</Button>
            </Link>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <CardTitle>Messages</CardTitle>
              <Link
                href="/participant/messages"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                View all →
              </Link>
            </div>
            {recentMessages.length === 0 ? (
              <p className="mt-2 text-sm text-navy-500">
                No messages yet. Your navigator is one tap away.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {recentMessages.map((m) => (
                  <li key={m.id} className="rounded-lg bg-navy-50 p-2 text-sm">
                    <span className="font-medium text-navy-800">
                      {m.from === "navigator" ? "Navigator" : "You"}:
                    </span>{" "}
                    <span className="text-navy-600">{m.body.slice(0, 90)}{m.body.length > 90 ? "…" : ""}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Link
            href="/participant/progress"
            className="block text-center text-sm font-medium text-teal-700 hover:underline"
          >
            See your personal progress →
          </Link>
        </>
      )}

      <DemoControls participantId={participant.id} stage={stage} />
    </div>
  );
}

function NextActionCard({ stage }: { stage: Stage }) {
  const content: Record<
    Stage,
    { title: string; body: string; href: string; cta: string; badge?: React.ReactNode }
  > = {
    onboarding: {
      title: "Welcome! Let's get set up",
      body: "A couple of quick preferences and a plain-language consent — no medical history needed.",
      href: "/participant/onboarding",
      cta: "Start onboarding",
    },
    schedule: {
      title: "Schedule your screening",
      body: "Pick a demo donation center and time that works for you.",
      href: "/participant/schedule",
      cta: "Find a center",
    },
    appointment_scheduled: {
      title: "You're booked",
      body: "Your screening appointment is scheduled. After your donation, your sample goes to processing.",
      href: "/participant/schedule",
      cta: "View appointment",
    },
    result_processing: {
      title: "Result processing",
      body: "Your sample was collected. You'll see your result here as soon as your navigator releases it.",
      href: "/participant",
      cta: "Refresh",
    },
    result_available: {
      title: "Your result is ready",
      body: "Your A1C screening result has been released, with a plain-language explanation of what it means.",
      href: "/participant/results",
      cta: "View my result",
    },
    enrollment_offered: {
      title: "Prevention program offered",
      body: "Based on your result, you qualify for a structured prevention program. Joining is entirely your choice.",
      href: "/participant/enroll",
      cta: "Learn about the program",
      badge: <PathwayBadge pathway="PREDIABETES_NAVIGATION" />,
    },
    enrolled: {
      title: "You're enrolled — keep the streak going",
      body: "Daily check-ins and short modules are the heart of the program. Small and steady wins.",
      href: "/participant/checkin",
      cta: "Do today's check-in",
      badge: <PathwayBadge pathway="PREDIABETES_NAVIGATION" />,
    },
    clinical_followup: {
      title: "Clinical follow-up recommended",
      body: "Your nurse navigator will help you arrange a visit with a clinician. This is a recommendation, not a diagnosis.",
      href: "/participant/results",
      cta: "Review my result",
      badge: <PathwayBadge pathway="CLINICAL_REFERRAL" />,
    },
    foundational: {
      title: "You're all set — explore your education hub",
      body: "Your result was in the typical range. Browse short modules to keep healthy habits going.",
      href: "/participant/education",
      cta: "Open education hub",
      badge: <PathwayBadge pathway="FOUNDATIONAL_EDUCATION" />,
    },
  };
  const c = content[stage];
  return (
    <Card className="border-teal-200 bg-teal-50">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            Next step
          </p>
          <h2 className="mt-1 text-lg font-semibold text-navy-900">{c.title}</h2>
        </div>
        {c.badge}
      </div>
      <p className="mt-1 text-sm text-navy-600">{c.body}</p>
      <Link href={c.href}>
        <Button className="mt-3">{c.cta}</Button>
      </Link>
    </Card>
  );
}

function DemoControls({
  participantId,
  stage,
}: {
  participantId: string;
  stage: Stage;
}) {
  const { store } = useStore();
  const showAdvance =
    stage === "appointment_scheduled" || stage === "result_processing";
  return (
    <Card className="border-dashed border-navy-200 bg-navy-50/50 p-4">
      <p className="text-xs font-semibold text-navy-500">
        Demo controls (not a participant capability)
      </p>
      <p className="mt-1 text-xs text-navy-400">
        There is no real lab in this prototype. Results normally appear when a
        navigator enters and releases them; this shortcut simulates that
        without waiting.
      </p>
      <div className="mt-2 flex gap-2">
        {showAdvance && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => store.demoAdvanceJourney(participantId)}
          >
            Simulate {stage === "appointment_scheduled" ? "sample collection" : "result processing"}
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={() => store.resetDemo()}>
          Reset demo data
        </Button>
      </div>
    </Card>
  );
}
