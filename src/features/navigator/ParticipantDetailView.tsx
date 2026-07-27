"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, PathwayBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Input";
import { fmtDate, fmtDateTime, isOverdue } from "@/lib/format";
import { useStore } from "@/lib/store";

export function ParticipantDetailView({
  participantId,
}: {
  participantId: string;
}) {
  const { store } = useStore();
  const [draft, setDraft] = useState("");

  let detail;
  try {
    detail = store.getParticipantDetail(participantId);
  } catch {
    return (
      <Card>
        <CardTitle>Participant not found</CardTitle>
        <Link
          href="/navigator/cohort"
          className="mt-2 inline-block text-sm text-teal-700 hover:underline"
        >
          Back to cohort
        </Link>
      </Card>
    );
  }

  const { participant, result, appointment, enrollment, educationProgress, checkins, messages, tasks, audit } = detail;

  const timeline = [
    participant.consent.consentedAt && {
      at: participant.consent.consentedAt,
      label: "Consent given",
    },
    appointment && {
      at: appointment.slot,
      label: `Appointment at ${appointment.centerName} (${appointment.status.replace("_", " ")})`,
    },
    result && {
      at: result.releasedAt ?? result.collectedDate,
      label: `A1C result released — pathway ${result.pathway.replaceAll("_", " ").toLowerCase()}`,
    },
    result?.viewedAt && { at: result.viewedAt, label: "Result viewed by participant" },
    enrollment.startedAt && { at: enrollment.startedAt, label: "Enrolled in prevention program" },
  ]
    .filter((x): x is { at: string; label: string } => Boolean(x))
    .sort((a, b) => a.at.localeCompare(b.at));

  const trend = checkins.map((c) => ({
    day: new Date(c.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    activityMinutes: c.analysis.durationMinutes ?? 0,
    mealsLogged: c.analysis.mealItems.length,
  }));
  const activeDays = checkins.filter((c) => (c.analysis.durationMinutes ?? 0) > 0).length;

  return (
    <div className="space-y-4">
      <Link href="/navigator/cohort" className="text-sm text-teal-700 hover:underline">
        ← Cohort
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-navy-900">
          {participant.name}
        </h1>
        <span className="font-mono text-sm text-navy-500">{participant.studyId}</span>
        {result && <PathwayBadge pathway={result.pathway} />}
        {result && (
          <Badge tone="neutral">A1C {result.a1c.toFixed(1)}% (synthetic)</Badge>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <CardTitle>Journey timeline</CardTitle>
            <ol className="mt-3 space-y-2 border-l-2 border-teal-200 pl-4">
              {timeline.map((t) => (
                <li key={t.at + t.label} className="relative text-sm">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-teal-500"
                  />
                  <span className="text-navy-800">{t.label}</span>
                  <span className="ml-2 text-xs text-navy-400">{fmtDate(t.at)}</span>
                </li>
              ))}
              {timeline.length === 0 && (
                <li className="text-sm text-navy-400">No events yet.</li>
              )}
            </ol>
          </Card>

          <Card>
            <CardTitle>Status</CardTitle>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-navy-500">Consent</dt>
              <dd className="text-navy-800">
                {participant.consent.research ? "Research ✓" : "Not consented"}
                {participant.consent.digitalComms ? " · Digital comms ✓" : ""}
              </dd>
              <dt className="text-navy-500">Enrollment</dt>
              <dd className="text-navy-800">{enrollment.status.replace("_", " ")}</dd>
              <dt className="text-navy-500">Education</dt>
              <dd className="text-navy-800">
                {educationProgress.filter((e) => e.completed).length} module(s) completed
              </dd>
              <dt className="text-navy-500">Language</dt>
              <dd className="text-navy-800">{participant.language}</dd>
            </dl>
          </Card>

          <Card>
            <CardTitle>Open tasks</CardTitle>
            {tasks.filter((t) => t.status === "open").length === 0 ? (
              <p className="mt-2 text-sm text-navy-400">None.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {tasks
                  .filter((t) => t.status === "open")
                  .map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-navy-100 p-3"
                    >
                      <div className="text-sm">
                        <p className="font-medium text-navy-900">{t.title}</p>
                        <p className="text-xs text-navy-500">
                          {t.priority} priority · due {fmtDate(t.dueAt)}
                          {isOverdue(t.dueAt) ? " (overdue)" : ""}
                        </p>
                      </div>
                      <Button size="sm" onClick={() => store.resolveTask(t.id)}>
                        Resolve
                      </Button>
                    </li>
                  ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardTitle>Audit events</CardTitle>
            <ul className="mt-2 space-y-1.5">
              {audit
                .slice()
                .reverse()
                .map((a) => (
                  <li key={a.id} className="text-xs text-navy-500">
                    <span className="font-mono">{fmtDateTime(a.at)}</span> ·{" "}
                    <span className="font-medium text-navy-700">{a.actor}</span>{" "}
                    {a.action.replaceAll("_", " ")} — {a.detail}
                  </li>
                ))}
              {audit.length === 0 && (
                <li className="text-xs text-navy-400">No audit events.</li>
              )}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardTitle>Check-in trend</CardTitle>
            {trend.length === 0 ? (
              <p className="mt-2 text-sm text-navy-400">No check-ins yet.</p>
            ) : (
              <>
                <div className="mt-2 h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend} margin={{ left: -25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f2" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="activityMinutes"
                        name="Activity (min)"
                        stroke="#237a72"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="mealsLogged"
                        name="Meal items"
                        stroke="#2e5278"
                        strokeWidth={2}
                        strokeDasharray="5 3"
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-1 text-xs text-navy-500">
                  {activeDays} of {checkins.length} check-ins included physical
                  activity (solid teal line, minutes). Dashed navy line shows
                  meal items logged — the structured payoff of confirmed
                  check-ins.
                </p>
              </>
            )}
          </Card>

          <Card>
            <CardTitle>AI check-in summaries (participant-confirmed)</CardTitle>
            <ul className="mt-2 space-y-2">
              {checkins
                .slice()
                .reverse()
                .slice(0, 5)
                .map((c) => (
                  <li key={c.id} className="rounded-lg bg-navy-50 p-3 text-sm">
                    <p className="text-navy-700">{c.analysis.summary}</p>
                    <p className="mt-1 text-xs text-navy-400">
                      {fmtDate(c.date)} · confirmed by participant
                      {c.analysis.barrier ? ` · barrier: ${c.analysis.barrier}` : ""}
                      {c.analysis.safetyEscalation ? " · ⚠ flagged" : ""}
                    </p>
                  </li>
                ))}
              {checkins.length === 0 && (
                <li className="text-sm text-navy-400">No check-ins yet.</li>
              )}
            </ul>
          </Card>

          <Card>
            <CardTitle>Messages</CardTitle>
            <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                    m.from === "navigator"
                      ? "ml-auto bg-navy-700 text-white"
                      : "bg-navy-50 text-navy-800"
                  }`}
                >
                  <p>{m.body}</p>
                  <p
                    className={`mt-0.5 text-[10px] ${m.from === "navigator" ? "text-navy-300" : "text-navy-400"}`}
                  >
                    {m.from} · {fmtDateTime(m.sentAt)}
                  </p>
                </div>
              ))}
              {messages.length === 0 && (
                <p className="text-sm text-navy-400">No messages yet.</p>
              )}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                store.sendMessage(draft.trim(), participantId);
                setDraft("");
              }}
            >
              <label htmlFor="nav-reply" className="sr-only">
                Reply to participant
              </label>
              <Textarea
                id="nav-reply"
                rows={2}
                className="flex-1"
                placeholder="Reply…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <Button type="submit" disabled={!draft.trim()}>
                Send
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
