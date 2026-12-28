import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { Alert, Badge, btn, Card, EmptyState, PageHeader } from "@/components/ui";
import { BuildingThumb, FeatureTags, VerificationBadge, summarizeVerification } from "@/components/domain";
import { RatingLine } from "@/components/Stars";
import { SaveButton } from "@/components/SaveButton";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { coverSrc, fmtDate } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { Building, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Saved buildings" };

export default async function SavedPage() {
  await requireUser(undefined, "/saved");
  const [saved, others] = await Promise.all([
    safe(() => serverFetch<Paginated<Building>>("/saved?limit=50")),
    safe(() => serverFetch<Paginated<Building>>("/buildings?limit=8")),
  ]);
  const savedIds = new Set((saved?.data ?? []).map((b) => b.id));
  const suggestions = (others?.data ?? []).filter((b) => !savedIds.has(b.id)).slice(0, 2);

  return (
    <>
      <PageHeader title="Saved Buildings" subtitle="Keep useful campus places close at hand for your next visit." action={<Link href="/buildings" className={btn("navy")}>Browse directory</Link>} />
      {!saved && <Alert tone="warning" title="Can't reach the server" className="mb-4" />}
      <p className="mb-3 text-sm font-semibold">{saved?.meta.total ?? 0} saved building{saved?.meta.total === 1 ? "" : "s"}</p>

      {saved && saved.data.length === 0 ? (
        <EmptyState title="Nothing saved yet" action={<Link href="/buildings" className={btn("primary")}>Browse buildings</Link>}>Use &ldquo;Save building&rdquo; on any building page to keep it here.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {(saved?.data ?? []).map((b) => (
            <li key={b.id}>
              <Card className="flex flex-col gap-4 p-4 sm:flex-row">
                <BuildingThumb category={b.category} cover={coverSrc(b.coverImageUrl)} className="h-36 w-full shrink-0 rounded-lg sm:w-48" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">{b.name}</h2>
                    <Badge tone="green">Saved</Badge>
                  </div>
                  <p className="text-xs text-muted">{CATEGORY_LABEL[b.category]} · {b.address} · Saved {fmtDate(b.savedAt)}</p>
                  <div className="mt-2"><RatingLine rating={b.rating} /></div>
                  <div className="mt-2"><FeatureTags features={b.features} /></div>
                  <p className="mt-2 flex items-center gap-2 text-xs text-muted"><VerificationBadge status={summarizeVerification(b.features)} /> Check the building page for dates and evidence.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/buildings/${b.id}`} className={btn("primary", "sm")}>View building</Link>
                    <SaveButton buildingId={b.id} initiallySaved loggedIn small />
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Alert className="mt-6" title="Check before you travel">Saved buildings are bookmarks, not a guarantee of access. Feature labels and verification dates can change. Confirm current conditions with the venue.</Alert>

      {suggestions.length > 0 && (
        <>
          <h2 className="mb-1 mt-8 text-lg font-bold">Save another campus place</h2>
          <p className="mb-3 text-sm text-muted">Not saved yet. Explore these places and check their current accessibility information.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {suggestions.map((b) => (
              <Card key={b.id} className="p-4">
                <p className="font-bold">{b.name}</p>
                <p className="text-xs text-muted">{CATEGORY_LABEL[b.category]} · Not saved</p>
                <div className="mt-3 flex items-center gap-3"><SaveButton buildingId={b.id} initiallySaved={false} loggedIn small /><Link href={`/buildings/${b.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"><Info className="h-3.5 w-3.5" aria-hidden /> View details</Link></div>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  );
}
