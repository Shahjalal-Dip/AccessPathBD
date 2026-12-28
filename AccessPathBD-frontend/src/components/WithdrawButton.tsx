"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button } from "@/components/ui";
import { apiFetch, errorText } from "@/lib/client";

export function WithdrawButton({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function withdraw() {
    setBusy(true); setError("");
    try {
      await apiFetch(`/reports/${reportId}/withdraw`, { method: "POST" });
      router.refresh();
    } catch (e) {
      setError(errorText(e)); setBusy(false);
    }
  }

  if (!confirm) return <Button variant="danger" onClick={() => setConfirm(true)}>Withdraw report</Button>;
  return (
    <div className="space-y-2">
      {error && <Alert tone="error">{error}</Alert>}
      <p className="text-sm">Withdraw this report? You will not be able to reopen it, but you can submit a new one.</p>
      <div className="flex gap-2">
        <Button variant="dangerSolid" loading={busy} onClick={withdraw}>Yes, withdraw</Button>
        <Button variant="outline" onClick={() => setConfirm(false)}>Keep it</Button>
      </div>
    </div>
  );
}
