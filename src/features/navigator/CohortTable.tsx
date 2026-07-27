"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, PathwayBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Input";
import type { Pathway } from "@/core/types";
import { fmtDate, isOverdue } from "@/lib/format";
import { useStore } from "@/lib/store";

export function CohortTable() {
  const { store } = useStore();
  const db = store.getDb();
  const [search, setSearch] = useState("");
  const [pathwayFilter, setPathwayFilter] = useState<"all" | Pathway>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "released" | "awaiting">("all");

  const rows = db.participants
    .map((p) => {
      const result = db.results.find(
        (r) => r.participantId === p.id && r.status === "released",
      );
      const enrollment = db.enrollments.find((e) => e.participantId === p.id);
      const openTasks = db.tasks.filter(
        (t) => t.participantId === p.id && t.status === "open",
      );
      const lastCheckin = db.checkins
        .filter((c) => c.participantId === p.id)
        .at(-1);
      return { p, result, enrollment, openTasks, lastCheckin };
    })
    .filter(({ p, result }) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !p.studyId.toLowerCase().includes(q) &&
        !p.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (pathwayFilter !== "all" && result?.pathway !== pathwayFilter) {
        return false;
      }
      if (statusFilter === "released" && !result) return false;
      if (statusFilter === "awaiting" && result) return false;
      return true;
    });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">Cohort</h1>
        <p className="text-sm text-navy-500">
          {db.participants.length} synthetic participants.
        </p>
      </div>

      <Card>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Search" htmlFor="cohort-search">
            <Input
              id="cohort-search"
              placeholder="Study ID or name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>
          <Field label="Pathway" htmlFor="cohort-pathway">
            <Select
              id="cohort-pathway"
              value={pathwayFilter}
              onChange={(e) =>
                setPathwayFilter(e.target.value as "all" | Pathway)
              }
            >
              <option value="all">All pathways</option>
              <option value="FOUNDATIONAL_EDUCATION">Foundational Education</option>
              <option value="PREDIABETES_NAVIGATION">Prediabetes Navigation</option>
              <option value="CLINICAL_REFERRAL">Clinical Referral</option>
            </Select>
          </Field>
          <Field label="Result status" htmlFor="cohort-status">
            <Select
              id="cohort-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as typeof statusFilter)
              }
            >
              <option value="all">All</option>
              <option value="released">Result released</option>
              <option value="awaiting">Awaiting result</option>
            </Select>
          </Field>
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">
            Cohort table: study ID, name, pathway, result status, enrollment,
            last engagement, and open tasks per participant.
          </caption>
          <thead>
            <tr className="border-b border-navy-100 bg-navy-50 text-xs uppercase tracking-wide text-navy-500">
              <th scope="col" className="px-4 py-3">Study ID</th>
              <th scope="col" className="px-4 py-3">Name</th>
              <th scope="col" className="px-4 py-3">Pathway</th>
              <th scope="col" className="px-4 py-3">Result</th>
              <th scope="col" className="px-4 py-3">Enrollment</th>
              <th scope="col" className="px-4 py-3">Last check-in</th>
              <th scope="col" className="px-4 py-3">Tasks</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, result, enrollment, openTasks, lastCheckin }) => (
              <tr
                key={p.id}
                className="border-b border-navy-50 last:border-0 hover:bg-teal-50/50"
              >
                <td className="px-4 py-3 font-mono text-xs">
                  <Link
                    href={`/navigator/participants/${p.id}`}
                    className="font-medium text-teal-700 hover:underline"
                  >
                    {p.studyId}
                  </Link>
                </td>
                <td className="px-4 py-3 text-navy-800">{p.name}</td>
                <td className="px-4 py-3">
                  {result ? <PathwayBadge pathway={result.pathway} /> : <Badge>Pending</Badge>}
                </td>
                <td className="px-4 py-3 text-navy-600">
                  {result
                    ? `Released ${fmtDate(result.releasedAt)}${result.viewedAt ? " · viewed" : " · not viewed"}`
                    : "Awaiting"}
                </td>
                <td className="px-4 py-3 text-navy-600">
                  {enrollment && enrollment.status !== "not_applicable"
                    ? enrollment.status
                    : "—"}
                </td>
                <td className="px-4 py-3 text-navy-600">
                  {lastCheckin ? fmtDate(lastCheckin.date) : "—"}
                </td>
                <td className="px-4 py-3">
                  {openTasks.length === 0 ? (
                    <span className="text-navy-400">—</span>
                  ) : (
                    <Badge
                      tone={
                        openTasks.some((t) => isOverdue(t.dueAt))
                          ? "amber"
                          : "teal"
                      }
                    >
                      {openTasks.length} open
                      {openTasks.some((t) => isOverdue(t.dueAt))
                        ? " · overdue"
                        : ""}
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-navy-400">
                  No participants match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
