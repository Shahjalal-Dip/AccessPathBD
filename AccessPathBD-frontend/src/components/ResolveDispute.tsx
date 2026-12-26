"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, textareaCls } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";

export function ResolveDispute({ featureId, reportId }: { featureId: string; reportId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function go() {
    if (reason.trim().length < 10) return setError("Please explain why this report is correct (at least 10 characters).");
    setBusy(true); setError("");
    try {
      await apiFetch(`/admin/features/${featureId}/resolve-dispute`, { method: "POST", ...jsonBody({ winningReportId: reportId, reason: reason.trim() }) });
      router.refresh();
    } catch (e) {
      setError(errorText(e)); setBusy(false);
    }
  }

  if (!open) return <Button size="sm" variant="outline" onClick={() => setOpen(true)}>This report is correct</Button>;
  return (
    <div className="mt-3 space-y-2">
      {error && <Alert tone="error">{error}</Alert>}
      <label htmlFor={`r-${reportId}`} className="text-xs font-semibold">Why is this one correct? *</label>
      <textarea id={`r-${reportId}`} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className={textareaCls} placeholder="e.g. Confirmed in person on 12 Oct; the lift is out of order." />
      <div className="flex gap-2">
        <Button size="sm" loading={busy} onClick={go}>Resolve dispute</Button>
        <Button size="sm" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  );
}
