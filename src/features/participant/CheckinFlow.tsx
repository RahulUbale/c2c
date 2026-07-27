"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { checkinAnalysisSchema } from "@/core/checkin/schema";
import type { CheckinAnalysis } from "@/core/types";
import type { CheckinAnalysisResult } from "@/providers/ai/AIProvider";
import { getModule } from "@/providers/data/content";
import { useStore } from "@/lib/store";
import { useSpeechInput } from "./useSpeechInput";

type Step = "compose" | "analyzing" | "review" | "done";

const PROMPTS = [
  "What did you eat and drink today?",
  "What activity or movement did you do?",
  "What made healthy choices easier or harder today?",
];

export function CheckinFlow() {
  const { store } = useStore();
  const [step, setStep] = useState<Step>("compose");
  const [text, setText] = useState("");
  const [result, setResult] = useState<CheckinAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const speech = useSpeechInput((transcript) =>
    setText((t) => (t ? `${t} ${transcript}` : transcript)),
  );

  async function analyze() {
    // The participant has confirmed the transcript; only the text is sent.
    setStep("analyzing");
    setError(null);
    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as CheckinAnalysisResult;
      // Trust nothing: validate the server's payload again on the client.
      checkinAnalysisSchema.parse(payload.analysis);
      setResult(payload);
      setStep("review");
    } catch {
      setError("Something went wrong analyzing your check-in. Please try again.");
      setStep("compose");
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-4">
        <Card className="border-teal-200 bg-teal-50">
          <CardTitle>Check-in saved 🎉</CardTitle>
          <p className="mt-2 text-sm text-navy-600">
            Thanks for showing up for yourself today. Your confirmed check-in
            is now part of your progress.
          </p>
          <div className="mt-3 flex gap-2">
            <Link href="/participant/progress">
              <Button>See my progress</Button>
            </Link>
            <Link href="/participant">
              <Button variant="secondary">Home</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (step === "review" && result) {
    return (
      <ReviewStep
        rawText={text}
        result={result}
        onBack={() => setStep("compose")}
        onSave={(corrected) => {
          store.addCheckin(text.trim(), corrected, result.source);
          setStep("done");
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">Daily check-in</h1>
        <p className="text-sm text-navy-500">
          Your Care Companion organizes what you share — it never diagnoses,
          and it never decides your pathway.
        </p>
      </div>

      <Card>
        <ul className="space-y-1 text-sm text-navy-600">
          {PROMPTS.map((p) => (
            <li key={p}>• {p}</li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Tell me about your day</CardTitle>
          {speech.supported && (
            <Button
              size="sm"
              variant={speech.listening ? "danger" : "secondary"}
              aria-pressed={speech.listening}
              onClick={() => (speech.listening ? speech.stop() : speech.start())}
            >
              {speech.listening ? "■ Stop" : "🎙 Speak"}
            </Button>
          )}
        </div>
        {speech.listening && (
          <p role="status" className="mt-1 text-xs font-medium text-amber-700">
            Listening… speak naturally, then press Stop. You can edit the
            transcript before anything is analyzed.
          </p>
        )}
        {!speech.supported && (
          <p className="mt-1 text-xs text-navy-400">
            Voice input isn&apos;t available in this browser — typing works
            just as well.
          </p>
        )}
        <label htmlFor="checkin-text" className="sr-only">
          Check-in text
        </label>
        <Textarea
          id="checkin-text"
          rows={5}
          className="mt-3"
          placeholder="e.g. Oatmeal for breakfast, salad at lunch. Walked 20 minutes after dinner. Work made it a stressful day."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {error && (
          <p role="alert" className="mt-2 text-sm text-amber-800">
            {error}
          </p>
        )}
        <Button
          className="mt-3 w-full"
          size="lg"
          disabled={!text.trim() || step === "analyzing"}
          onClick={analyze}
        >
          {step === "analyzing"
            ? "Analyzing…"
            : "This looks right — analyze it"}
        </Button>
        <p className="mt-2 text-xs text-navy-400">
          Only this text is analyzed. Your name and details are never sent to
          the AI.
        </p>
      </Card>
    </div>
  );
}

function ReviewStep({
  rawText,
  result,
  onBack,
  onSave,
}: {
  rawText: string;
  result: CheckinAnalysisResult;
  onBack: () => void;
  onSave: (corrected: CheckinAnalysis) => void;
}) {
  const [mealItems, setMealItems] = useState(result.analysis.mealItems.join(", "));
  const [activityType, setActivityType] = useState(result.analysis.activityType ?? "");
  const [duration, setDuration] = useState(
    result.analysis.durationMinutes?.toString() ?? "",
  );
  const [barrier, setBarrier] = useState(result.analysis.barrier ?? "");

  const resources = result.analysis.suggestedResourceIds
    .map((id) => getModule(id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">
          Does this look right?
        </h1>
        <p className="text-sm text-navy-500">
          Correct anything before it&apos;s saved — you are the source of
          truth, not the AI.
        </p>
      </div>

      {result.fallback && (
        <Badge tone="amber">Demo AI response (local AI unavailable)</Badge>
      )}

      {result.analysis.safetyEscalation && (
        <Card className="border-amber-300 bg-amber-50">
          <p className="text-sm text-amber-900">
            You mentioned something that may deserve attention. Your navigator
            will follow up — and if you feel unwell right now, please contact a
            medical professional or local emergency services.
          </p>
        </Card>
      )}

      <Card>
        <CardTitle>Summary</CardTitle>
        <p className="mt-1 text-sm text-navy-600">{result.analysis.summary}</p>
        <p className="mt-2 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">
          {result.analysis.supportiveMessage}
        </p>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Extracted details — confirm or correct</CardTitle>
        <Field label="Meals and drinks (comma-separated)" htmlFor="r-meals">
          <Input
            id="r-meals"
            value={mealItems}
            onChange={(e) => setMealItems(e.target.value)}
          />
        </Field>
        <Field label="Activity type" htmlFor="r-activity" hint="Leave blank if none">
          <Input
            id="r-activity"
            value={activityType}
            onChange={(e) => setActivityType(e.target.value)}
          />
        </Field>
        <Field label="Activity minutes" htmlFor="r-duration">
          <Input
            id="r-duration"
            type="number"
            min={0}
            max={1440}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </Field>
        <Field label="What made it harder" htmlFor="r-barrier" hint="Leave blank if nothing">
          <Input
            id="r-barrier"
            value={barrier}
            onChange={(e) => setBarrier(e.target.value)}
          />
        </Field>
      </Card>

      {resources.length > 0 && (
        <Card>
          <CardTitle>Might help</CardTitle>
          <ul className="mt-2 space-y-1">
            {resources.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/participant/education/${m.id}`}
                  className="text-sm font-medium text-teal-700 hover:underline"
                >
                  {m.title} ({m.minutes} min)
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onBack}>
          Edit my check-in
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            const durationNum = duration.trim() === "" ? null : parseInt(duration, 10);
            onSave({
              ...result.analysis,
              mealItems: mealItems
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              activityType: activityType.trim() || null,
              durationMinutes:
                durationNum !== null && Number.isFinite(durationNum) && durationNum >= 0
                  ? Math.min(durationNum, 1440)
                  : null,
              barrier: barrier.trim() || null,
            });
          }}
        >
          Confirm and save
        </Button>
      </div>
      <p className="text-xs text-navy-400">
        Original entry: “{rawText.slice(0, 140)}
        {rawText.length > 140 ? "…" : ""}”
      </p>
    </div>
  );
}
