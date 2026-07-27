// Server-side provider selection. This module is the ONE place that knows
// which AIProvider implementation is in use. Import it only from server code
// (API routes); env vars here are server-only and never reach the browser.

import type { AIProvider } from "@/providers/ai/AIProvider";
import { MockAIProvider } from "@/providers/ai/MockAIProvider";
import { OllamaAIProvider } from "@/providers/ai/OllamaAIProvider";

export function getAIProvider(): AIProvider {
  const mode = process.env.AI_PROVIDER ?? "mock";
  if (mode === "ollama") {
    return new OllamaAIProvider({
      baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
      model: process.env.OLLAMA_MODEL ?? "llama3.1",
      apiKey: process.env.OLLAMA_API_KEY ?? process.env.AI_API_KEY,
    });
  }
  return new MockAIProvider();
}
