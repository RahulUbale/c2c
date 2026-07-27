import type { A1cRangeCategory, Pathway } from "../types";

/**
 * Deterministic pathway stratification. This is the ONLY place a pathway is
 * ever computed. The AI layer has no ability to set, override, or influence it.
 *
 *   a1c < 5.7          -> FOUNDATIONAL_EDUCATION
 *   5.7 <= a1c < 6.5   -> PREDIABETES_NAVIGATION
 *   a1c >= 6.5         -> CLINICAL_REFERRAL
 */
export function assignPathway(a1c: number): Pathway {
  if (!Number.isFinite(a1c) || a1c <= 0 || a1c > 20) {
    throw new RangeError(`A1C value out of plausible range: ${a1c}`);
  }
  if (a1c < 5.7) return "FOUNDATIONAL_EDUCATION";
  if (a1c < 6.5) return "PREDIABETES_NAVIGATION";
  return "CLINICAL_REFERRAL";
}

/** De-identified band for export; derived from the same thresholds. */
export function a1cRangeCategory(a1c: number): A1cRangeCategory {
  const pathway = assignPathway(a1c);
  if (pathway === "FOUNDATIONAL_EDUCATION") return "below_5_7";
  if (pathway === "PREDIABETES_NAVIGATION") return "5_7_to_6_4";
  return "6_5_or_above";
}
