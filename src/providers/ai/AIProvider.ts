import type { CheckinAnalysis } from "@/core/types";

export interface CheckinAnalysisResult {
  analysis: CheckinAnalysis;
  /** Which engine actually produced this analysis. */
  source: "mock" | "ollama";
  /** True when the configured provider failed and the deterministic mock answered. */
  fallback: boolean;
}

/**
 * The AI seam. Implementations receive only the minimum synthetic check-in
 * text — never names, emails, appointment details, or identifiers. The AI has
 * no write access to anything and no ability to set a pathway.
 */
export interface AIProvider {
  analyzeCheckin(input: { text: string }): Promise<CheckinAnalysisResult>;
}
