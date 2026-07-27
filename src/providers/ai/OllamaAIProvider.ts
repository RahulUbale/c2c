import { checkinAnalysisSchema } from "@/core/checkin/schema";
import { EDUCATION_MODULES } from "@/providers/data/content";
import type { AIProvider, CheckinAnalysisResult } from "./AIProvider";
import { analyzeCheckinDeterministic } from "./MockAIProvider";

const VALID_RESOURCE_IDS = new Set(EDUCATION_MODULES.map((m) => m.id));

const SYSTEM_PROMPT = `You organize a short daily wellness check-in into JSON. The person is in a diabetes-PREVENTION education program. You are NOT a medical professional.

Rules:
- Do NOT diagnose, predict lab values, give medical or medication advice, calculate calories, or claim any behavior caused a lab result.
- Be warm and non-judgmental. Never shame.
- suggestedResourceIds may ONLY come from this list: ${EDUCATION_MODULES.map((m) => m.id).join(", ")}. Suggest at most 2, or none.
- Set safetyEscalation to true ONLY if the text mentions concerning symptoms (e.g. chest pain, fainting, dizziness, trouble breathing).
- supportiveMessage is ONE short encouraging sentence with at most one small, gentle suggestion.

Respond with ONLY a JSON object matching exactly:
{"summary": string, "mealItems": string[], "activityType": string|null, "durationMinutes": number|null, "barrier": string|null, "confidence": number between 0 and 1, "supportiveMessage": string, "suggestedResourceIds": string[], "safetyEscalation": boolean}`;

interface OllamaOptions {
  baseUrl: string;
  model: string;
  apiKey?: string;
  timeoutMs?: number;
  /** Injectable for tests. */
  fetchImpl?: typeof fetch;
}

/**
 * Calls a locally running Ollama server or an online AI model (e.g. Ollama Cloud, GLM-4, DeepSeek, OpenRouter).
 * Server-side only (used from the Next.js API route), never from the browser.
 * Receives only the check-in text. Any failure, timeout, or schema-invalid output
 * falls back to the deterministic analyzer so the check-in flow never breaks.
 */
export class OllamaAIProvider implements AIProvider {
  private baseUrl: string;
  private model: string;
  private apiKey?: string;
  private timeoutMs: number;
  private fetchImpl: typeof fetch;

  constructor(options: OllamaOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.model = options.model;
    this.apiKey = options.apiKey;
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async analyzeCheckin(input: { text: string }): Promise<CheckinAnalysisResult> {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      let response: Response;

      // Determine endpoint URL (supports local Ollama /api/chat, remote OpenAI /v1/chat/completions, GLM /v4/chat/completions, etc.)
      let url = this.baseUrl;
      if (!url.endsWith("/api/chat") && !url.endsWith("/chat/completions")) {
        if (url.includes("/v4") || url.includes("/v1") || url.includes("/completions")) {
          url = `${url}/chat/completions`;
        } else {
          url = `${url}/api/chat`;
        }
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (this.apiKey) {
        headers["Authorization"] = `Bearer ${this.apiKey}`;
      }

      try {
        response = await this.fetchImpl(url, {
          method: "POST",
          headers,
          signal: controller.signal,
          body: JSON.stringify({
            model: this.model,
            stream: false,
            format: "json",
            response_format: { type: "json_object" },
            options: { temperature: 0 },
            temperature: 0,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: input.text },
            ],
          }),
        });

        // Fallback endpoint retry if 404 on /api/chat
        if (response.status === 404 && url.endsWith("/api/chat")) {
          const fallbackUrl = `${this.baseUrl}/chat/completions`;
          response = await this.fetchImpl(fallbackUrl, {
            method: "POST",
            headers,
            signal: controller.signal,
            body: JSON.stringify({
              model: this.model,
              stream: false,
              response_format: { type: "json_object" },
              temperature: 0,
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: input.text },
              ],
            }),
          });
        }
      } finally {
        clearTimeout(timer);
      }

      if (!response.ok) {
        throw new Error(`AI Provider returned HTTP ${response.status}`);
      }

      const payload = (await response.json()) as {
        message?: { content?: string };
        choices?: Array<{ message?: { content?: string } }>;
      };

      let content =
        payload.message?.content ?? payload.choices?.[0]?.message?.content;
      if (!content) throw new Error("AI provider response had no message content");

      // Clean markdown formatting if present (e.g. ```json ... ```)
      content = content.trim();
      if (content.startsWith("```")) {
        content = content
          .replace(/^```(?:json)?\n?/, "")
          .replace(/\n?```$/, "")
          .trim();
      }

      const parsed = checkinAnalysisSchema.parse(JSON.parse(content));
      // Defense in depth: the model may only reference resources that exist.
      parsed.suggestedResourceIds = parsed.suggestedResourceIds
        .filter((id) => VALID_RESOURCE_IDS.has(id))
        .slice(0, 2);
      return { analysis: parsed, source: "ollama", fallback: false };
    } catch (error) {
      // Log non-sensitive info only — never the check-in text.
      console.warn(
        `[ai] Ollama unavailable or returned invalid output (${error instanceof Error ? error.name : "unknown"}); using deterministic fallback.`,
      );
      return {
        analysis: analyzeCheckinDeterministic(input.text),
        source: "mock",
        fallback: true,
      };
    }
  }
}
