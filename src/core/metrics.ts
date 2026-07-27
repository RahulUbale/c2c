import type { Db, Pathway } from "./types";

// Pure cohort metrics for the navigator dashboard. Data in, numbers out.

export interface CohortStats {
  totalParticipants: number;
  byPathway: Record<Pathway, number>;
  awaitingResult: number;
  enrollmentOffered: number;
  enrollmentStarted: number;
  enrollmentCompleted: number;
  /** started / offered, as a fraction 0..1, or null when nothing was offered */
  conversionRate: number | null;
  dueForFollowUp: number;
  overdueFollowUp: number;
  openTasks: number;
  checkinsLast7Days: number;
}

export function computeCohortStats(db: Db, now: Date = new Date()): CohortStats {
  const released = db.results.filter((r) => r.status === "released");
  const byPathway: Record<Pathway, number> = {
    FOUNDATIONAL_EDUCATION: 0,
    PREDIABETES_NAVIGATION: 0,
    CLINICAL_REFERRAL: 0,
  };
  for (const r of released) byPathway[r.pathway] += 1;

  const releasedIds = new Set(released.map((r) => r.participantId));
  const awaitingResult = db.participants.filter(
    (p) => !releasedIds.has(p.id),
  ).length;

  const offered = db.enrollments.filter((e) => e.status !== "not_applicable");
  const started = db.enrollments.filter(
    (e) => e.status === "started" || e.status === "completed",
  );
  const completed = db.enrollments.filter((e) => e.status === "completed");

  const openTasks = db.tasks.filter((t) => t.status === "open");
  const soon = now.getTime() + 3 * 24 * 60 * 60 * 1000;
  const overdue = openTasks.filter((t) => new Date(t.dueAt).getTime() < now.getTime());
  const dueSoon = openTasks.filter((t) => {
    const due = new Date(t.dueAt).getTime();
    return due >= now.getTime() && due <= soon;
  });

  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const checkinsLast7Days = db.checkins.filter(
    (c) => new Date(c.date).getTime() >= weekAgo,
  ).length;

  return {
    totalParticipants: db.participants.length,
    byPathway,
    awaitingResult,
    enrollmentOffered: offered.length,
    enrollmentStarted: started.length,
    enrollmentCompleted: completed.length,
    conversionRate: offered.length > 0 ? started.length / offered.length : null,
    dueForFollowUp: dueSoon.length,
    overdueFollowUp: overdue.length,
    openTasks: openTasks.length,
    checkinsLast7Days,
  };
}

export interface WeeklyCheckins {
  weekLabel: string;
  count: number;
}

/** Check-ins per ISO week over the trailing `weeks` weeks, oldest first. */
export function checkinsPerWeek(
  db: Db,
  weeks = 6,
  now: Date = new Date(),
): WeeklyCheckins[] {
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const buckets: WeeklyCheckins[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const end = now.getTime() - i * msPerWeek;
    const start = end - msPerWeek;
    const count = db.checkins.filter((c) => {
      const t = new Date(c.date).getTime();
      return t > start && t <= end;
    }).length;
    const label =
      i === 0 ? "This week" : i === 1 ? "Last week" : `${i} weeks ago`;
    buckets.push({ weekLabel: label, count });
  }
  return buckets;
}
