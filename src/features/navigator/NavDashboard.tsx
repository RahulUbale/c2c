"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, StatCard } from "@/components/ui/Card";
import { checkinsPerWeek, computeCohortStats } from "@/core/metrics";
import { PATHWAY_LABELS } from "@/core/types";
import { fmtDate, isOverdue } from "@/lib/format";
import { useStore } from "@/lib/store";

const PATHWAY_COLORS: Record<string, string> = {
  FOUNDATIONAL_EDUCATION: "#2e5278",
  PREDIABETES_NAVIGATION: "#30988c",
  CLINICAL_REFERRAL: "#dd8f1f",
};

export function NavDashboard() {
  const { store } = useStore();
  const db = store.getDb();
  const stats = computeCohortStats(db);
  const weekly = checkinsPerWeek(db);
  const tasks = store
    .listTasks()
    .filter((t) => t.status === "open")
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  const pathwayData = Object.entries(stats.byPathway).map(([key, count]) => ({
    name: PATHWAY_LABELS[key as keyof typeof PATHWAY_LABELS],
    key,
    count,
  }));

  const funnelData = [
    { stage: "Offered", count: stats.enrollmentOffered },
    { stage: "Started", count: stats.enrollmentStarted },
    { stage: "Completed", count: stats.enrollmentCompleted },
  ];

  const followUpData = [
    { name: "Due soon", count: stats.dueForFollowUp, fill: "#30988c" },
    { name: "Overdue", count: stats.overdueFollowUp, fill: "#dd8f1f" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">
          Cohort overview
        </h1>
        <p className="text-sm text-navy-500">
          Synthetic research cohort — all figures are demo data.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Participants" value={stats.totalParticipants} />
        <StatCard
          label="Awaiting result"
          value={stats.awaitingResult}
          hint="No released result yet"
        />
        <StatCard
          label="Enrollment conversion"
          value={
            stats.conversionRate === null
              ? "—"
              : `${Math.round(stats.conversionRate * 100)}%`
          }
          hint={`${stats.enrollmentStarted} of ${stats.enrollmentOffered} offered`}
        />
        <StatCard
          label="Check-ins, last 7 days"
          value={stats.checkinsLast7Days}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Cohort by pathway</CardTitle>
          <div className="mt-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pathwayData}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {pathwayData.map((entry) => (
                    <Cell key={entry.key} fill={PATHWAY_COLORS[entry.key]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-navy-500">
            {pathwayData.map((d) => `${d.name}: ${d.count}`).join(" · ")}. Of{" "}
            {stats.totalParticipants} participants,{" "}
            {stats.byPathway.PREDIABETES_NAVIGATION} are in the prediabetes
            navigation pathway.
          </p>
        </Card>

        <Card>
          <CardTitle>Enrollment funnel</CardTitle>
          <div className="mt-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ left: -25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f2" />
                <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#30988c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-navy-500">
            {stats.enrollmentOffered} offered → {stats.enrollmentStarted}{" "}
            started → {stats.enrollmentCompleted} completed.
            {stats.conversionRate !== null &&
              ` Conversion from offer to start is ${Math.round(stats.conversionRate * 100)}%.`}
          </p>
        </Card>

        <Card>
          <CardTitle>Engagement over time</CardTitle>
          <div className="mt-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly} margin={{ left: -25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f2" />
                <XAxis dataKey="weekLabel" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Check-ins"
                  stroke="#237a72"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-navy-500">
            Cohort check-ins per week over the last {weekly.length} weeks.{" "}
            {weekly.at(-1)?.count ?? 0} so far this week.
          </p>
        </Card>

        <Card>
          <CardTitle>Follow-ups due vs overdue</CardTitle>
          <div className="mt-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={followUpData} margin={{ left: -25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f2" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {followUpData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-navy-500">
            {stats.dueForFollowUp} follow-up{stats.dueForFollowUp === 1 ? "" : "s"}{" "}
            due within 3 days and {stats.overdueFollowUp} overdue, out of{" "}
            {stats.openTasks} open task{stats.openTasks === 1 ? "" : "s"}.
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Task queue</CardTitle>
          <Badge tone={tasks.some((t) => isOverdue(t.dueAt)) ? "amber" : "teal"}>
            {tasks.length} open
          </Badge>
        </div>
        {tasks.length === 0 ? (
          <p className="mt-2 text-sm text-navy-500">Queue is clear. 🎉</p>
        ) : (
          <ul className="mt-3 divide-y divide-navy-100">
            {tasks.map((t) => {
              const participant = db.participants.find(
                (p) => p.id === t.participantId,
              );
              return (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-navy-900">
                      {t.title}
                      <span className="ml-2 text-xs text-navy-400">
                        {participant?.studyId} · {participant?.name}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-navy-500">{t.detail}</p>
                    <p className="mt-0.5 text-xs">
                      <Badge
                        tone={
                          t.priority === "high"
                            ? "amber"
                            : t.priority === "medium"
                              ? "teal"
                              : "neutral"
                        }
                      >
                        {t.priority} priority
                      </Badge>{" "}
                      <span
                        className={
                          isOverdue(t.dueAt)
                            ? "font-semibold text-amber-800"
                            : "text-navy-500"
                        }
                      >
                        due {fmtDate(t.dueAt)}
                        {isOverdue(t.dueAt) ? " (overdue)" : ""}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link href={`/navigator/participants/${t.participantId}`}>
                      <Button size="sm" variant="secondary">
                        Open record
                      </Button>
                    </Link>
                    <Button size="sm" onClick={() => store.resolveTask(t.id)}>
                      Resolve
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
