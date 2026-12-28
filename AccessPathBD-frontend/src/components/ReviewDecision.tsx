"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, textareaCls } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";

export function ReviewDecision({ id }: { id: string }) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(decision: "APPROVED" | "REJECTED") {
    if (decision === "REJECTED" && note.trim().length < 10) return setError("Explain what the author should change (at least 10 characters). They will see this note.");
    setBusy(true); setError("");
    try {
      await apiFetch(`/admin/reviews/${id}/decision`, { method: "PATCH", ...jsonBody({ decision, note: note.trim() || undefined }) });
      router.refresh();
    } catch (e) {
      setError(errorText(e)); setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      {error && <Alert tone="error">{error}</Alert>}
      {rejecting && (
        <div>
          <label htmlFor={`n-${id}`} className="text-xs font-semibold">Note to the author *</label>
          <textarea id={`n-${id}`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={textareaCls} placeholder="e.g. Please remove the personal details and say when you visited." />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {!rejecting && <Button size="sm" loading={busy} onClick={() => decide("APPROVED")}>Publish review</Button>}
        {rejecting ? (
          <>
            <Button size="sm" variant="dangerSolid" loading={busy} onClick={() => decide("REJECTED")}>Confirm: do not publish</Button>
            <Button size="sm" variant="outline" onClick={() => setRejecting(false)}>Cancel</Button>
          </>
        ) : (
          <Button size="sm" variant="danger" onClick={() => setRejecting(true)}>Do not publish</Button>
        )}
      </div>
    </div>
  );
}
