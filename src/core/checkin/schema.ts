import { z } from "zod";
import type { CheckinAnalysis } from "../types";

/**
 * Every AI output — mock or Ollama — must parse against this schema before it
 * is shown to a participant or stored. Invalid output triggers the
 * deterministic fallback; it never reaches the UI.
 */
export const checkinAnalysisSchema = z.object({
  summary: z.string().min(1).max(600),
  mealItems: z.array(z.string().min(1).max(120)).max(20),
  activityType: z.string().min(1).max(80).nullable(),
  durationMinutes: z.number().int().min(0).max(24 * 60).nullable(),
  barrier: z.string().min(1).max(200).nullable(),
  confidence: z.number().min(0).max(1),
  supportiveMessage: z.string().min(1).max(400),
  suggestedResourceIds: z.array(z.string().min(1).max(60)).max(5),
  safetyEscalation: z.boolean(),
}) satisfies z.ZodType<CheckinAnalysis>;

/** What the client is allowed to send to the check-in API: text only, no identifiers. */
export const checkinRequestSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

export type CheckinRequest = z.infer<typeof checkinRequestSchema>;
