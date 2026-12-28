"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Alert } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";
import type { Role, User } from "@/lib/types";

export function UserControls({ user, isSelf }: { user: User; isSelf: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function patch(path: string, body: object) {
    setBusy(true); setError("");
    try {
      await apiFetch(`/admin/users/${user.id}/${path}`, { method: "PATCH", ...jsonBody(body) });
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`role-${user.id}`}>Role for {user.fullName}</label>
      <select id={`role-${user.id}`} value={user.role} disabled={isSelf || busy} onChange={(e) => patch("role", { role: e.target.value as Role })} className="h-9 rounded-lg border border-line bg-white px-2 text-sm disabled:bg-slate-50">
        <option value="CONTRIBUTOR">Contributor</option><option value="MODERATOR">Moderator</option><option value="ADMIN">Admin</option>
      </select>
      <Button size="sm" variant={user.isActive ? "danger" : "outline"} disabled={isSelf || busy} onClick={() => patch("status", { isActive: !user.isActive })}>
        {user.isActive ? "Deactivate" : "Reactivate"}
      </Button>
      {error && <div className="w-full"><Alert tone="error">{error}</Alert></div>}
    </div>
  );
}
