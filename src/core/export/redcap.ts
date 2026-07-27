import { a1cRangeCategory } from "../pathway/assignPathway";
import type { Db, Participant } from "../types";

/**
 * De-identified export row. Deliberately excludes names, emails, addresses,
 * raw check-in transcripts, AI summaries, and private notes. The raw A1C value
 * is reduced to a range category.
 */
export interface RedcapRow {
  study_id: string;
  consent_status: string;
  a1c_range_category: string;
  assigned_pathway: string;
  result_viewed: string;
  enrollment_status: string;
  enrollment_date: string;
  education_modules_completed: number;
  check_in_count: number;
  last_engagement_date: string;
  navigator_task_status: string;
  follow_up_due: string;
}

export const REDCAP_COLUMNS: (keyof RedcapRow)[] = [
  "study_id",
  "consent_status",
  "a1c_range_category",
  "assigned_pathway",
  "result_viewed",
  "enrollment_status",
  "enrollment_date",
  "education_modules_completed",
  "check_in_count",
  "last_engagement_date",
  "navigator_task_status",
  "follow_up_due",
];

function isoDateOnly(iso: string | null): string {
  return iso ? iso.slice(0, 10) : "";
}

function lastEngagement(db: Db, p: Participant): string {
  const dates: string[] = [
    ...db.checkins.filter((c) => c.participantId === p.id).map((c) => c.date),
    ...db.educationProgress
      .filter((e) => e.participantId === p.id)
      .map((e) => e.updatedAt),
    ...db.messages
      .filter((m) => m.participantId === p.id && m.from === "participant")
      .map((m) => m.sentAt),
    ...db.results
      .filter((r) => r.participantId === p.id && r.viewedAt)
      .map((r) => r.viewedAt as string),
  ];
  if (dates.length === 0) return "";
  return isoDateOnly(dates.sort().at(-1) ?? null);
}

/** Pure derivation: full demo snapshot in, de-identified rows out. */
export function toRedcapRows(db: Db): RedcapRow[] {
  return db.participants.map((p) => {
    const result = db.results.find(
      (r) => r.participantId === p.id && r.status === "released",
    );
    const enrollment = db.enrollments.find((e) => e.participantId === p.id);
    const openTasks = db.tasks.filter(
      (t) => t.participantId === p.id && t.status === "open",
    );
    const followUpDue = openTasks.some(
      (t) => new Date(t.dueAt).getTime() <= Date.now(),
    );
    return {
      study_id: p.studyId,
      consent_status: p.consent.research ? "consented" : "not_consented",
      a1c_range_category: result ? a1cRangeCategory(result.a1c) : "",
      assigned_pathway: result ? result.pathway : "",
      result_viewed: result ? (result.viewedAt ? "yes" : "no") : "",
      enrollment_status: enrollment?.status ?? "not_applicable",
      enrollment_date: isoDateOnly(enrollment?.startedAt ?? null),
      education_modules_completed: db.educationProgress.filter(
        (e) => e.participantId === p.id && e.completed,
      ).length,
      check_in_count: db.checkins.filter((c) => c.participantId === p.id)
        .length,
      last_engagement_date: lastEngagement(db, p),
      navigator_task_status:
        openTasks.length > 0 ? "open" : "none_open",
      follow_up_due: followUpDue ? "yes" : "no",
    };
  });
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/** Pure CSV builder: rows in, RFC-4180-style string out. */
export function buildRedcapCsv(rows: RedcapRow[]): string {
  const header = REDCAP_COLUMNS.join(",");
  const lines = rows.map((row) =>
    REDCAP_COLUMNS.map((col) => csvEscape(row[col])).join(","),
  );
  return [header, ...lines].join("\r\n") + "\r\n";
}
