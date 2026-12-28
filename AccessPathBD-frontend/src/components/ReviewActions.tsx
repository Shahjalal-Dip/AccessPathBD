"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button } from "@/components/ui";
import { apiFetch, errorText } from "@/lib/client";

/** Remove / withdraw a review the user wrote (their own content, so it is deleted outright). */
export function RemoveReview({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function go() {
    setBusy(true); setError("");
    try { await apiFetch(`/reviews/${id}`, { method: "DELETE" }); router.refresh(); }
    catch (e) { setError(errorText(e)); setBusy(false); }
  }
  if (!ask) return <button onClick={() => setAsk(true)} className="text-sm font-semibold text-red-700 hover:underline">{label}</button>;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {error && <Alert tone="error">{error}</Alert>}
      <span className="text-sm">Delete this review?</span>
      <Button size="sm" variant="dangerSolid" loading={busy} onClick={go}>Yes, delete</Button>
      <Button size="sm" variant="outline" onClick={() => setAsk(false)}>Keep</Button>
    </span>
  );
}
