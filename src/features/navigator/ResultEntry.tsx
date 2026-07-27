"use client";

import { useState } from "react";
import { Badge, PathwayBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Field, Input, Select } from "@/components/ui/Input";
import { assignPathway } from "@/core/pathway/assignPathway";
import type { Pathway } from "@/core/types";
import { PATHWAY_LABELS } from "@/core/types";
import { useStore } from "@/lib/store";

export function ResultEntry() {
  const { store } = useStore();
  const participants = store.listParticipants();
  const [participantId, setParticipantId] = useState("");
  const [a1cText, setA1cText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [released, setReleased] = useState<string | null>(null);

  const a1c = parseFloat(a1cText);
  let preview: Pathway | null = null;
  let previewError: string | null = null;
  if (a1cText.trim() !== "") {
    try {
      preview = assignPathway(a1c);
    } catch {
      previewError = "Enter a plausible A1C value (above 0 and at most 20).";
    }
  }

  const selected = participants.find((p) => p.id === participantId);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">Result entry</h1>
        <p className="text-sm text-navy-500">
          Enter a synthetic A1C. The pathway below is computed live by the
          deterministic engine — the same function used everywhere in the app.
        </p>
      </div>

      <Card className="border-amber-200 bg-amber-50 p-4">
        <p className="text-sm text-amber-900">
          ⚠ This is a synthetic demo workflow, not a lab interface. Never enter
          real patient data.
        </p>
      </Card>

      <Card className="space-y-4">
        <Field label="Participant" htmlFor="re-participant">
          <Select
            id="re-participant"
            value={participantId}
            onChange={(e) => {
              setParticipantId(e.target.value);
              setReleased(null);
            }}
          >
            <option value="">Select a synthetic participant…</option>
            {participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.studyId} — {p.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="A1C value (%)"
          htmlFor="re-a1c"
          hint="Boundaries: below 5.7 foundational · 5.7–6.4 prediabetes navigation · 6.5+ clinical referral"
        >
          <Input
            id="re-a1c"
            type="number"
            step="0.1"
            min="3"
            max="20"
            value={a1cText}
            onChange={(e) => {
              setA1cText(e.target.value);
              setReleased(null);
            }}
          />
        </Field>

        <div aria-live="polite">
          {previewError && (
            <p role="alert" className="text-sm text-amber-800">
              {previewError}
            </p>
          )}
          {preview && (
            <div className="rounded-lg border border-navy-100 bg-navy-50 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-navy-500">
                Deterministic pathway preview
              </p>
              <div className="mt-1 flex items-center gap-2">
                <PathwayBadge pathway={preview} />
                {preview === "CLINICAL_REFERRAL" && (
                  <Badge tone="amber">Will auto-create a high-priority task</Badge>
                )}
                {preview === "PREDIABETES_NAVIGATION" && (
                  <Badge tone="teal">Will offer enrollment</Badge>
                )}
              </div>
            </div>
          )}
        </div>

        <Button
          size="lg"
          disabled={!selected || !preview}
          onClick={() => setConfirming(true)}
        >
          Review and release…
        </Button>

        {released && (
          <p role="status" className="text-sm font-medium text-teal-700">
            {released}
          </p>
        )}
      </Card>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Confirm and release result"
      >
        {selected && preview && (
          <div className="space-y-3">
            <p className="text-sm text-navy-600">
              Release a synthetic A1C of <strong>{a1c.toFixed(1)}%</strong> for{" "}
              <strong>
                {selected.studyId} — {selected.name}
              </strong>
              ? The participant will see it immediately, assigned to the{" "}
              <strong>{PATHWAY_LABELS[preview]}</strong> pathway.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  store.enterAndReleaseResult(selected.id, a1c);
                  setConfirming(false);
                  setReleased(
                    `Released ${a1c.toFixed(1)}% for ${selected.studyId} — pathway ${PATHWAY_LABELS[preview]}.`,
                  );
                  setA1cText("");
                  setParticipantId("");
                }}
              >
                Confirm release
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
