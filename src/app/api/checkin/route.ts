import { NextResponse } from "next/server";
import { checkinRequestSchema } from "@/core/checkin/schema";
import { getAIProvider } from "@/lib/config";

// The ONLY place the app talks to an AI provider. Runs server-side; the
// browser never calls Ollama directly. The request contains only the
// synthetic check-in text — no names, emails, or identifiers.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = checkinRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request: expected { text: string }." },
      { status: 400 },
    );
  }
  // Providers validate their own output and fall back deterministically,
  // so this endpoint never fails the check-in flow.
  const result = await getAIProvider().analyzeCheckin({
    text: parsed.data.text,
  });
  return NextResponse.json(result);
}
