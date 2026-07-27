import { describe, expect, it } from "vitest";
import { a1cRangeCategory, assignPathway } from "./assignPathway";

describe("assignPathway boundaries", () => {
  it("5.6 -> FOUNDATIONAL_EDUCATION (just below the prediabetes threshold)", () => {
    expect(assignPathway(5.6)).toBe("FOUNDATIONAL_EDUCATION");
  });

  it("5.7 -> PREDIABETES_NAVIGATION (inclusive lower bound)", () => {
    expect(assignPathway(5.7)).toBe("PREDIABETES_NAVIGATION");
  });

  it("6.4 -> PREDIABETES_NAVIGATION (just below the clinical threshold)", () => {
    expect(assignPathway(6.4)).toBe("PREDIABETES_NAVIGATION");
  });

  it("6.5 -> CLINICAL_REFERRAL (inclusive lower bound)", () => {
    expect(assignPathway(6.5)).toBe("CLINICAL_REFERRAL");
  });

  it("seed values map to the expected pathways", () => {
    expect(assignPathway(5.4)).toBe("FOUNDATIONAL_EDUCATION");
    expect(assignPathway(6.1)).toBe("PREDIABETES_NAVIGATION");
    expect(assignPathway(6.8)).toBe("CLINICAL_REFERRAL");
  });

  it("rejects implausible values", () => {
    expect(() => assignPathway(0)).toThrow(RangeError);
    expect(() => assignPathway(-1)).toThrow(RangeError);
    expect(() => assignPathway(25)).toThrow(RangeError);
    expect(() => assignPathway(Number.NaN)).toThrow(RangeError);
  });
});

describe("a1cRangeCategory", () => {
  it("derives de-identified bands from the same thresholds", () => {
    expect(a1cRangeCategory(5.6)).toBe("below_5_7");
    expect(a1cRangeCategory(5.7)).toBe("5_7_to_6_4");
    expect(a1cRangeCategory(6.4)).toBe("5_7_to_6_4");
    expect(a1cRangeCategory(6.5)).toBe("6_5_or_above");
  });
});
