"use client";

// Visualizes the three A1C bands with an optional marker. The bands mirror
// exactly what core/pathway/assignPathway computes — the visual reinforces
// the same deterministic rule, it does not re-implement policy elsewhere.

const MIN = 4.5;
const MAX = 8.0;

function pct(v: number): number {
  return Math.min(100, Math.max(0, ((v - MIN) / (MAX - MIN)) * 100));
}

export function A1cRangeBar({ value }: { value?: number }) {
  return (
    <div>
      <div
        className="relative h-4 w-full overflow-hidden rounded-full"
        role="img"
        aria-label={
          value !== undefined
            ? `A1C scale from 4.5 to 8 percent. Typical range below 5.7, elevated range 5.7 to 6.4, clinical follow-up range 6.5 and above. This result: ${value} percent.`
            : "A1C scale from 4.5 to 8 percent with three ranges."
        }
      >
        <div
          className="absolute inset-y-0 left-0 bg-navy-200"
          style={{ width: `${pct(5.7)}%` }}
        />
        <div
          className="absolute inset-y-0 bg-teal-300"
          style={{ left: `${pct(5.7)}%`, width: `${pct(6.5) - pct(5.7)}%` }}
        />
        <div
          className="absolute inset-y-0 right-0 bg-amber-300"
          style={{ left: `${pct(6.5)}%` }}
        />
        {value !== undefined && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 w-1 rounded bg-navy-900"
            style={{ left: `calc(${pct(value)}% - 2px)` }}
          />
        )}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-navy-500">
        <span>Below 5.7 — typical</span>
        <span>5.7–6.4 — elevated</span>
        <span>6.5+ — follow-up</span>
      </div>
    </div>
  );
}
