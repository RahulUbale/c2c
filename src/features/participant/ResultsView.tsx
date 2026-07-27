"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PathwayBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import type { Pathway } from "@/core/types";
import { EDUCATION_MODULES } from "@/providers/data/content";
import { fmtDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { A1cRangeBar } from "./A1cRangeBar";

const EXPLANATIONS: Record<Pathway, { meaning: string; next: string }> = {
  FOUNDATIONAL_EDUCATION: {
    meaning:
      "Your screening result is below 5.7%, which is in the typical range. That's good news — and a good moment to keep healthy habits going.",
    next: "Explore the education hub whenever you like. No targeted follow-up is needed.",
  },
  PREDIABETES_NAVIGATION: {
    meaning:
      "Your screening result is between 5.7% and 6.4%. This means your average blood sugar over the past few months was higher than typical — sometimes called the prediabetes range. It is an early signal, not a diagnosis, and many people in this range never develop diabetes.",
    next: "You qualify for a structured prevention program, and your navigator is here to help. Enrolling is entirely your choice.",
  },
  CLINICAL_REFERRAL: {
    meaning:
      "Your screening result is 6.5% or higher. A single screening result does not diagnose anything by itself, but it does mean a clinician should take a closer look.",
    next: "Your nurse navigator will reach out to help you arrange a clinical follow-up visit. Until then, the education hub and daily check-ins remain available to you.",
  },
};

export function ResultsView() {
  const { store } = useStore();
  const result = store.getOwnResult();

  useEffect(() => {
    if (result && !result.viewedAt) store.markResultViewed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.id]);

  if (!result) {
    return (
      <Card>
        <CardTitle>No result yet</CardTitle>
        <p className="mt-2 text-sm text-navy-500">
          Your result will appear here once your navigator releases it.
        </p>
        <Link href="/participant">
          <Button variant="secondary" className="mt-3">
            Back to dashboard
          </Button>
        </Link>
      </Card>
    );
  }

  const explanation = EXPLANATIONS[result.pathway];
  const relevantModules = EDUCATION_MODULES.filter((m) =>
    m.pathways.includes(result.pathway),
  ).slice(0, 3);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-navy-900">
        Your screening result
      </h1>

      <Card>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-navy-500">
              A1C · sample from {fmtDate(result.collectedDate)} · synthetic
            </p>
            <p className="mt-1 text-5xl font-bold text-navy-900">
              {result.a1c.toFixed(1)}
              <span className="text-2xl text-navy-400">%</span>
            </p>
          </div>
          <PathwayBadge pathway={result.pathway} />
        </div>
        <div className="mt-4">
          <A1cRangeBar value={result.a1c} />
        </div>
      </Card>

      <Card>
        <CardTitle>What this means</CardTitle>
        <p className="mt-2 text-sm text-navy-600">{explanation.meaning}</p>
        <h3 className="mt-3 text-sm font-semibold text-navy-800">
          Your next step
        </h3>
        <p className="mt-1 text-sm text-navy-600">{explanation.next}</p>
        {result.pathway === "PREDIABETES_NAVIGATION" && (
          <Link href="/participant/enroll">
            <Button className="mt-3">See the prevention program</Button>
          </Link>
        )}
      </Card>

      <Card>
        <CardTitle>Learn more</CardTitle>
        <ul className="mt-2 space-y-2">
          {relevantModules.map((m) => (
            <li key={m.id}>
              <Link
                href={`/participant/education/${m.id}`}
                className="flex items-center justify-between rounded-lg border border-navy-100 p-3 text-sm hover:bg-navy-50"
              >
                <span className="font-medium text-navy-800">{m.title}</span>
                <span className="text-xs text-navy-400">{m.minutes} min</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-xs text-navy-400">
        This prototype shows a synthetic screening value for demonstration. It
        is not a lab report, not a diagnosis, and not medical advice. Questions
        about your health always belong with a clinician.
      </p>
    </div>
  );
}
