import type { ReactNode } from "react";
import type { Pathway } from "@/core/types";
import { PATHWAY_LABELS } from "@/core/types";

type Tone = "navy" | "teal" | "amber" | "neutral";

const TONES: Record<Tone, string> = {
  navy: "bg-navy-100 text-navy-800 border-navy-200",
  teal: "bg-teal-100 text-teal-800 border-teal-200",
  amber: "bg-amber-100 text-amber-800 border-amber-200",
  neutral: "bg-navy-50 text-navy-600 border-navy-100",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Pathways use tone + label, never color alone. */
export function PathwayBadge({ pathway }: { pathway: Pathway }) {
  const tone: Tone =
    pathway === "FOUNDATIONAL_EDUCATION"
      ? "navy"
      : pathway === "PREDIABETES_NAVIGATION"
        ? "teal"
        : "amber";
  return <Badge tone={tone}>{PATHWAY_LABELS[pathway]}</Badge>;
}
