"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark } from "lucide-react";
import { btn, cx } from "@/components/ui";
import { apiFetch } from "@/lib/client";

/** Bookmark toggle. Logged-out visitors are sent to sign in and brought back. */
export function SaveButton({ buildingId, initiallySaved, loggedIn, small }: { buildingId: string; initiallySaved: boolean; loggedIn: boolean; small?: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!loggedIn) return router.push(`/login?next=${encodeURIComponent(`/buildings/${buildingId}`)}`);
    const next = !saved;
    setSaved(next); setBusy(true); // optimistic
    try {
      await apiFetch(`/saved/${buildingId}`, { method: next ? "PUT" : "DELETE" });
      router.refresh();
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button onClick={toggle} disabled={busy} aria-pressed={saved} className={cx(btn(saved ? "primary" : "outline", small ? "sm" : "md"))}>
      <Bookmark className={cx("h-4 w-4", saved && "fill-current")} aria-hidden />
      {saved ? "Saved" : "Save building"}
    </button>
  );
}
