"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardTitle } from "@/components/ui/Card";
import { assignPathway } from "@/core/pathway/assignPathway";
import { PATHWAY_LABELS } from "@/core/types";
import { EDUCATION_MODULES } from "@/providers/data/content";
import { useStore } from "@/lib/store";

export function EducationHub() {
  const { store } = useStore();
  const progress = store.listOwnEducationProgress();

  const byId = new Map(progress.map((p) => [p.moduleId, p]));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">Education hub</h1>
        <p className="text-sm text-navy-500">
          Short, plain-language modules. No lectures, no walls of text.
        </p>
      </div>

      <RangeExplorer />

      <ul className="space-y-3">
        {EDUCATION_MODULES.map((m) => {
          const p = byId.get(m.id);
          return (
            <li key={m.id}>
              <Link href={`/participant/education/${m.id}`} className="block">
                <Card className="transition-shadow hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-navy-900">
                        {m.title}
                      </p>
                      <p className="mt-0.5 text-xs text-navy-500">
                        {m.category} · {m.minutes} min read
                      </p>
                      <p className="mt-1 text-[11px] text-navy-400">
                        {m.sourceLabel}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {p?.completed && <Badge tone="teal">✓ Completed</Badge>}
                      {p?.bookmarked && <Badge tone="amber">★ Saved</Badge>}
                    </div>
                  </div>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Interactive A1C range explorer. Moving the slider shows what each band
 * means — and the band labels come from the SAME deterministic engine
 * (assignPathway) that assigns real pathways. The visual reinforces the rule;
 * it never replaces it.
 */
function RangeExplorer() {
  const [value, setValue] = useState(5.9);
  const pathway = assignPathway(value);

  const description =
    pathway === "FOUNDATIONAL_EDUCATION"
      ? "In the typical range. Education stays available; no targeted follow-up is needed."
      : pathway === "PREDIABETES_NAVIGATION"
        ? "In the elevated (prediabetes) range. Targeted education, an offer to enroll in prevention support, and ongoing check-ins."
        : "In the clinical follow-up range. A nurse navigator helps arrange a clinical visit. Screening is not a diagnosis.";

  return (
    <Card>
      <CardTitle>Explore the A1C ranges</CardTitle>
      <p className="mt-1 text-xs text-navy-500">
        Slide to any value to see which support pathway it maps to. This is for
        learning only — your own pathway comes from your released result.
      </p>
      <label htmlFor="range-explorer" className="sr-only">
        Explore A1C values
      </label>
      <input
        id="range-explorer"
        type="range"
        min={4.5}
        max={8.0}
        step={0.1}
        value={value}
        onChange={(e) => setValue(parseFloat(e.target.value))}
        className="mt-3 w-full accent-teal-600"
        aria-valuetext={`${value.toFixed(1)} percent, ${PATHWAY_LABELS[pathway]}`}
      />
      <div className="mt-2 flex items-center justify-between">
        <p className="text-2xl font-bold text-navy-900">
          {value.toFixed(1)}
          <span className="text-sm text-navy-400">%</span>
        </p>
        <Badge
          tone={
            pathway === "FOUNDATIONAL_EDUCATION"
              ? "navy"
              : pathway === "PREDIABETES_NAVIGATION"
                ? "teal"
                : "amber"
          }
        >
          {PATHWAY_LABELS[pathway]}
        </Badge>
      </div>
      <p role="status" className="mt-2 text-sm text-navy-600">
        {description}
      </p>
    </Card>
  );
}
