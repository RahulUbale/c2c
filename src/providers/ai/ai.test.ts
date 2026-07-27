import { describe, expect, it } from "vitest";
import { checkinAnalysisSchema } from "@/core/checkin/schema";
import { MockAIProvider } from "./MockAIProvider";
import { OllamaAIProvider } from "./OllamaAIProvider";

const SAMPLE =
  "Oatmeal for breakfast and a salad for lunch. Walked 20 minutes. Work was hectic.";

describe("MockAIProvider", () => {
  it("returns deterministic, schema-valid output", async () => {
    const provider = new MockAIProvider();
    const first = await provider.analyzeCheckin({ text: SAMPLE });
    const second = await provider.analyzeCheckin({ text: SAMPLE });
    expect(first).toEqual(second);
    expect(() => checkinAnalysisSchema.parse(first.analysis)).not.toThrow();
    expect(first.source).toBe("mock");
    expect(first.analysis.activityType).toBe("walking");
    expect(first.analysis.durationMinutes).toBe(20);
    expect(first.analysis.mealItems).toContain("oatmeal");
    expect(first.analysis.barrier).toBe("short on time");
  });

  it("flags safety escalation on concerning symptoms", async () => {
    const provider = new MockAIProvider();
    const result = await provider.analyzeCheckin({
      text: "Felt dizzy after climbing the stairs today.",
    });
    expect(result.analysis.safetyEscalation).toBe(true);
  });

  it("never diagnoses or predicts in its supportive message", async () => {
    const provider = new MockAIProvider();
    const result = await provider.analyzeCheckin({ text: SAMPLE });
    expect(result.analysis.supportiveMessage).not.toMatch(
      /diabet|diagnos|your a1c will/i,
    );
  });
});

function fakeFetch(response: () => Promise<Response>): typeof fetch {
  return (() => response()) as typeof fetch;
}

describe("OllamaAIProvider fallback", () => {
  it("uses Ollama output when it is valid", async () => {
    const valid = {
      summary: "A balanced day with a walk.",
      mealItems: ["oatmeal", "salad"],
      activityType: "walking",
      durationMinutes: 20,
      barrier: "busy at work",
      confidence: 0.9,
      supportiveMessage: "Great job on the walk!",
      suggestedResourceIds: ["everyday-movement", "not-a-real-module"],
      safetyEscalation: false,
    };
    const provider = new OllamaAIProvider({
      baseUrl: "http://localhost:11434",
      model: "test",
      fetchImpl: fakeFetch(async () =>
        new Response(
          JSON.stringify({ message: { content: JSON.stringify(valid) } }),
          { status: 200 },
        ),
      ),
    });
    const result = await provider.analyzeCheckin({ text: SAMPLE });
    expect(result.source).toBe("ollama");
    expect(result.fallback).toBe(false);
    // Invented resource ids are stripped — the AI cannot invent resources.
    expect(result.analysis.suggestedResourceIds).toEqual(["everyday-movement"]);
  });

  it("falls back to the deterministic mock on invalid JSON output", async () => {
    const provider = new OllamaAIProvider({
      baseUrl: "http://localhost:11434",
      model: "test",
      fetchImpl: fakeFetch(async () =>
        new Response(
          JSON.stringify({ message: { content: "{\"summary\": 42}" } }),
          { status: 200 },
        ),
      ),
    });
    const result = await provider.analyzeCheckin({ text: SAMPLE });
    expect(result.source).toBe("mock");
    expect(result.fallback).toBe(true);
    expect(() => checkinAnalysisSchema.parse(result.analysis)).not.toThrow();
  });

  it("falls back when the server is unreachable", async () => {
    const provider = new OllamaAIProvider({
      baseUrl: "http://localhost:11434",
      model: "test",
      fetchImpl: fakeFetch(async () => {
        throw new Error("ECONNREFUSED");
      }),
    });
    const result = await provider.analyzeCheckin({ text: SAMPLE });
    expect(result.fallback).toBe(true);
    expect(result.analysis.summary.length).toBeGreaterThan(0);
  });

  it("supports online OpenAI/GLM response choices format with API key and markdown codeblock stripping", async () => {
    const valid = {
      summary: "Balanced diet and walk.",
      mealItems: ["salad"],
      activityType: "walking",
      durationMinutes: 30,
      barrier: null,
      confidence: 0.95,
      supportiveMessage: "Keep moving!",
      suggestedResourceIds: ["everyday-movement"],
      safetyEscalation: false,
    };
    let capturedHeaders: Headers | undefined;
    const provider = new OllamaAIProvider({
      baseUrl: "https://open.bigmodel.cn/api/paas/v4",
      model: "glm-4-flash",
      apiKey: "test-key-123",
      fetchImpl: (async (_url: string, init?: RequestInit) => {
        capturedHeaders = new Headers(init?.headers);
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: "```json\n" + JSON.stringify(valid) + "\n```",
                },
              },
            ],
          }),
          { status: 200 },
        );
      }) as typeof fetch,
    });
    const result = await provider.analyzeCheckin({ text: SAMPLE });
    expect(result.source).toBe("ollama");
    expect(result.fallback).toBe(false);
    expect(result.analysis.activityType).toBe("walking");
    expect(capturedHeaders?.get("Authorization")).toBe("Bearer test-key-123");
  });
});
