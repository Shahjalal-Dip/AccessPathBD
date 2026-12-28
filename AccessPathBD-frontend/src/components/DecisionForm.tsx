"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert, Button, btn, cx, textareaCls } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";
import type { FeatureView } from "@/lib/types";

type Decision = "APPROVED" | "REJECTED" | "NEEDS_CLARIFICATION";
const CHOICES: { value: Decision; label: string; cls: string }[] = [
  { value: "APPROVED", label: "Approve", cls: "border-brand text-brand-dark bg-mint" },
  { value: "REJECTED", label: "Reject report", cls: "border-red-400 text-red-700 bg-red-50" },
  { value: "NEEDS_CLARIFICATION", label: "Request more information", cls: "border-amber-400 text-amber-800 bg-amber-50" },
];

export function DecisionForm({ reportId, buildingId }: { reportId: string; buildingId: string }) {
  const [decision, setDecision] = useState<Decision | "">("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ feature: FeatureView | null } | null>(null);

  const needsReason = decision === "REJECTED" || decision === "NEEDS_CLARIFICATION";

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!decision) return setError("Choose an outcome first.");
    if (needsReason && reason.trim().length < 10) return setError("Please give a clear reason (at least 10 characters). The contributor will see it.");
    if (!confirmed) return setError("Please confirm you reviewed the evidence.");
    setBusy(true); setError("");
    try {
      const res = await apiFetch<{ feature: FeatureView | null }>(`/admin/reports/${reportId}/decision`, {
        method: "PATCH", ...jsonBody({ decision, reason: reason.trim() || undefined }),
      });
      setResult(res); // keep the confirmation on screen; do not refresh it away
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  if (result)
    return (
      <div className="space-y-3">
        <Alert tone="success" title="Decision recorded">
          {result.feature
            ? `The feature is now "${result.feature.status.toLowerCase()}" and ${result.feature.verificationStatus === "DISPUTED" ? "DISPUTED: another recent approved report disagrees, so it needs a resolution on the Verification page." : "verified."}`
            : "The contributor can see your reason in their report timeline."}
        </Alert>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/reports" className={btn("primary")}>Back to queue</Link>
          {result.feature?.verificationStatus === "DISPUTED" && <Link href="/admin/verification" className={btn("outline")}>Resolve dispute</Link>}
          <Link href={`/buildings/${buildingId}?tab=features`} className={btn("outline")}>View building</Link>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <div role="radiogroup" aria-label="Decision" className="flex flex-wrap gap-2">
        {CHOICES.map((c) => (
          <button
            key={c.value} type="button" role="radio" aria-checked={decision === c.value}
            onClick={() => setDecision(c.value)}
            className={cx("rounded-lg border px-4 py-2 text-sm font-semibold transition", decision === c.value ? `${c.cls} ring-2 ring-offset-1 ring-current` : "border-line bg-white hover:bg-slate-50")}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="reason" className="mb-1.5 block text-sm font-semibold">Decision reason{needsReason ? " *" : " (optional)"}</label>
        <textarea id="reason" rows={4} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} className={textareaCls}
          placeholder={decision === "NEEDS_CLARIFICATION" ? "Say exactly what the contributor should add or correct…" : "Explain the outcome. This is shared with the contributor."} />
        <p className="mt-1 text-xs text-muted">Required for rejection and information requests. It is shared with the contributor.</p>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#008a73]" />
        I have reviewed the evidence and confirm this decision is accurate.
      </label>
      <div className="flex items-center gap-3">
        <Button type="submit" loading={busy}>Confirm &amp; record decision</Button>
        <span className="text-xs text-muted">The audit log records outcome, reason, reviewer and time.</span>
      </div>
    </form>
  );
}
