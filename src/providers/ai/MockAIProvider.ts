import type { CheckinAnalysis } from "@/core/types";
import { EDUCATION_MODULES } from "@/providers/data/content";
import type { AIProvider, CheckinAnalysisResult } from "./AIProvider";

// Deterministic, no-network analysis. The same input always produces the
// same output, which makes the demo predictable and the fallback safe.

const FOOD_WORDS = [
  "oatmeal", "berries", "salad", "pasta", "eggs", "toast", "chicken", "rice",
  "sandwich", "smoothie", "yogurt", "granola", "stir fry", "cereal", "tacos",
  "pizza", "burger", "soup", "fruit", "apple", "banana", "beans", "fish",
  "vegetables", "veggie", "wrap", "soda", "juice", "coffee", "tea", "water",
  "cookies", "candy", "dessert", "chips", "bread", "cheese", "potato",
];

const ACTIVITIES: [RegExp, string][] = [
  [/\b(walk|walked|walking)\b/i, "walking"],
  [/\b(run|ran|running|jog|jogged|jogging)\b/i, "running"],
  [/\b(bike|biked|biking|cycling|cycled)\b/i, "cycling"],
  [/\byoga\b/i, "yoga"],
  [/\b(stretch|stretched|stretching)\b/i, "stretching"],
  [/\b(swim|swam|swimming)\b/i, "swimming"],
  [/\b(gym|weights|lifted|lifting|workout)\b/i, "strength training"],
  [/\b(danced|dancing|dance)\b/i, "dancing"],
  [/\b(gardening|yard work)\b/i, "gardening"],
];

const BARRIERS: [RegExp, string][] = [
  [/\b(busy|hectic|no time|didn'?t have time)\b/i, "short on time"],
  [/\b(tired|exhausted|fatigued|low energy)\b/i, "low energy or tiredness"],
  [/\b(stress|stressed|stressful|anxious|overwhelmed)\b/i, "stress"],
  [/\b(rain|raining|weather|too hot|too cold)\b/i, "weather"],
  [/\b(work was|long shift|overtime)\b/i, "work demands"],
  [/\b(craving|cravings|tempted)\b/i, "cravings"],
];

const SAFETY_PATTERNS =
  /\b(chest pain|faint(ed)?|dizzy|dizziness|passed out|can'?t breathe|shortness of breath|severe pain|blurry vision|numbness|emergency)\b/i;

const VALID_RESOURCE_IDS = new Set(EDUCATION_MODULES.map((m) => m.id));

export function analyzeCheckinDeterministic(text: string): CheckinAnalysis {
  const lower = text.toLowerCase();

  const mealItems = FOOD_WORDS.filter((w) => lower.includes(w)).slice(0, 10);

  let activityType: string | null = null;
  for (const [pattern, label] of ACTIVITIES) {
    if (pattern.test(text)) {
      activityType = label;
      break;
    }
  }

  let durationMinutes: number | null = null;
  const hourMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hour|hr)s?\b/);
  const minMatch = lower.match(/(\d+)\s*(?:minute|min)s?\b/);
  if (hourMatch) durationMinutes = Math.round(parseFloat(hourMatch[1]) * 60);
  else if (minMatch) durationMinutes = parseInt(minMatch[1], 10);
  if (durationMinutes !== null && activityType === null) durationMinutes = null;

  let barrier: string | null = null;
  for (const [pattern, label] of BARRIERS) {
    if (pattern.test(text)) {
      barrier = label;
      break;
    }
  }

  const safetyEscalation = SAFETY_PATTERNS.test(text);

  const suggestedResourceIds: string[] = [];
  if (!activityType) suggestedResourceIds.push("everyday-movement");
  if (barrier === "stress" || barrier === "low energy or tiredness") {
    suggestedResourceIds.push("sleep-stress");
  }
  if (/\b(soda|candy|dessert|cookies|chips)\b/i.test(text)) {
    suggestedResourceIds.push("balanced-plates");
  }

  const parts: string[] = [];
  if (mealItems.length > 0) {
    parts.push(`Meals mentioned: ${mealItems.slice(0, 4).join(", ")}.`);
  }
  if (activityType) {
    parts.push(
      durationMinutes
        ? `Activity: ${activityType} for about ${durationMinutes} minutes.`
        : `Activity: ${activityType}.`,
    );
  } else {
    parts.push("No activity mentioned today.");
  }
  if (barrier) parts.push(`Barrier noted: ${barrier}.`);
  const summary = parts.join(" ") || "Check-in recorded.";

  const supportiveMessage = safetyEscalation
    ? "Thank you for sharing that. Your navigator will follow up with you — and if you feel unwell right now, please contact a medical professional."
    : barrier
      ? "Thanks for naming what made today harder — that honesty is useful. One small step tomorrow is plenty."
      : activityType
        ? "Nice work fitting movement into your day. Keeping it small and regular is exactly right."
        : "Thanks for checking in. If it helps, a ten-minute walk after a meal is an easy place to start.";

  return {
    summary,
    mealItems,
    activityType,
    durationMinutes,
    barrier,
    confidence: 0.75,
    supportiveMessage,
    suggestedResourceIds: suggestedResourceIds
      .filter((id) => VALID_RESOURCE_IDS.has(id))
      .slice(0, 3),
    safetyEscalation,
  };
}

export class MockAIProvider implements AIProvider {
  async analyzeCheckin(input: { text: string }): Promise<CheckinAnalysisResult> {
    return {
      analysis: analyzeCheckinDeterministic(input.text),
      source: "mock",
      fallback: false,
    };
  }
}
