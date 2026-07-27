import { describe, expect, it } from "vitest";
import { buildSeedDb } from "@/providers/data/seed";
import { buildRedcapCsv, REDCAP_COLUMNS, toRedcapRows } from "./redcap";

describe("REDCap export", () => {
  it("produces one de-identified row per participant", () => {
    const rows = toRedcapRows(buildSeedDb());
    expect(rows).toHaveLength(3);
    const b = rows.find((r) => r.study_id === "C2C-1002");
    expect(b).toMatchObject({
      consent_status: "consented",
      a1c_range_category: "5_7_to_6_4",
      assigned_pathway: "PREDIABETES_NAVIGATION",
      result_viewed: "yes",
      enrollment_status: "offered",
    });
    expect(b?.check_in_count).toBe(5);
  });

  it("excludes names, emails, raw transcripts, and raw A1C values", () => {
    const db = buildSeedDb();
    const csv = buildRedcapCsv(toRedcapRows(db));
    for (const p of db.participants) {
      expect(csv).not.toContain(p.name);
      expect(csv).not.toContain(p.preferredName);
      expect(csv).not.toContain(p.email);
    }
    for (const c of db.checkins) {
      expect(csv).not.toContain(c.rawText);
    }
    // Raw A1C values are reduced to range categories.
    expect(csv).not.toMatch(/\b5\.4\b|\b6\.1\b|\b6\.8\b/);
    expect(csv).toContain("5_7_to_6_4");
  });

  it("emits a stable header and escapes fields correctly", () => {
    const csv = buildRedcapCsv([
      {
        study_id: 'C2C-"X",1',
        consent_status: "consented",
        a1c_range_category: "below_5_7",
        assigned_pathway: "FOUNDATIONAL_EDUCATION",
        result_viewed: "no",
        enrollment_status: "not_applicable",
        enrollment_date: "",
        education_modules_completed: 0,
        check_in_count: 0,
        last_engagement_date: "",
        navigator_task_status: "none_open",
        follow_up_due: "no",
      },
    ]);
    const [header, row] = csv.split("\r\n");
    expect(header).toBe(REDCAP_COLUMNS.join(","));
    expect(row).toContain('"C2C-""X"",1"');
  });
});
