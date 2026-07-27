"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { buildRedcapCsv, REDCAP_COLUMNS, toRedcapRows } from "@/core/export/redcap";
import { useStore } from "@/lib/store";

export function ExportPanel() {
  const { store } = useStore();
  const [status, setStatus] = useState<string | null>(null);

  function downloadCsv() {
    const rows = toRedcapRows(store.getDb());
    const csv = buildRedcapCsv(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `c2c-prevent-redcap-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(`Prepared ${rows.length} de-identified rows.`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">REDCap export</h1>
        <p className="text-sm text-navy-500">
          De-identified study data, ready for a research data pipeline.
        </p>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Export status</CardTitle>
          <Badge tone="amber">Prototype only</Badge>
        </div>
        <p className="mt-2 text-sm text-navy-600">
          The export includes: {REDCAP_COLUMNS.join(", ")}.
        </p>
        <p className="mt-2 text-sm text-navy-600">
          It deliberately excludes names, emails, addresses, raw check-in
          transcripts, private notes — and even raw A1C values, which are
          reduced to range categories.
        </p>
        <div className="mt-4 flex gap-2">
          <Button onClick={downloadCsv}>Prepare REDCap Export (CSV)</Button>
          <Button
            variant="secondary"
            disabled
            title="Requires institutional approval and a live REDCap API integration — future capability."
          >
            Send to REDCap
          </Button>
        </div>
        <p className="mt-2 text-xs text-navy-400">
          “Send to REDCap” is disabled: a live transfer requires institutional
          approval and a REDCap API token, which this prototype intentionally
          does not include.
        </p>
        {status && (
          <p role="status" className="mt-2 text-sm font-medium text-teal-700">
            {status}
          </p>
        )}
      </Card>

      <Card>
        <CardTitle>Demo data</CardTitle>
        <p className="mt-2 text-sm text-navy-600">
          Clears localStorage and re-seeds the three deterministic synthetic
          participants.
        </p>
        <Button
          variant="danger"
          className="mt-3"
          onClick={() => {
            store.resetDemo();
            setStatus("Demo data reset to the deterministic seed.");
          }}
        >
          Reset Demo Data
        </Button>
      </Card>
    </div>
  );
}
