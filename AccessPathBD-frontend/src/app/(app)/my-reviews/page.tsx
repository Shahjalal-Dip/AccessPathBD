import type { Metadata } from "next";
import Link from "next/link";
import { Alert, Badge, btn, Card, cx, EmptyState, PageHeader } from "@/components/ui";
import { RemoveReview } from "@/components/ReviewActions";
import { Stars } from "@/components/Stars";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate } from "@/lib/format";
import type { Paginated, Review, ReviewStatus } from "@/lib/types";

export const metadata: Metadata = { title: "My reviews" };

const TABS: { id: string; label: string; match?: ReviewStatus }[] = [
  { id: "all", label: "All" }, { id: "approved", label: "Approved", match: "APPROVED" },
  { id: "pending", label: "Pending", match: "PENDING" }, { id: "rejected", label: "Not published", match: "REJECTED" },
];
const TONE = { APPROVED: "green", PENDING: "blue", REJECTED: "red" } as const;
const LABEL = { APPROVED: "Approved", PENDING: "Pending", REJECTED: "Not published" } as const;

export default async function MyReviewsPage({ searchParams }: { searchParams: Promise<{ tab?: string; submitted?: string }> }) {
  await requireUser(undefined, "/my-reviews");
  const { tab = "all", submitted } = await searchParams;
  const res = await safe(() => serverFetch<Paginated<Review>>("/reviews/mine?limit=100"));
  const all = res?.data ?? [];
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];
  const shown = all.filter((r) => !active.match || r.status === active.match);
  const n = (s?: ReviewStatus) => (s ? all.filter((r) => r.status === s).length : all.length);

  return (
    <>
      <PageHeader title="My Reviews" subtitle="Your campus experiences, with a clear record of moderation." />
      {submitted && <Alert tone="success" title="Review submitted" className="mb-4">A moderator will check it before it is published.</Alert>}
      {!res && <Alert tone="warning" title="Can't reach the server" className="mb-4" />}
      <Alert title={`${all.length} submitted review${all.length === 1 ? "" : "s"}`} className="mb-4">Reviews are opinions, not verified accessibility facts. Review approval checks community guidelines; it does not verify a building&apos;s accessibility.</Alert>

      <div role="tablist" aria-label="Filter reviews" className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.id} href={`/my-reviews?tab=${t.id}`} aria-current={t.id === active.id ? "page" : undefined} className={cx("rounded-full border px-3 py-1 text-xs font-semibold", t.id === active.id ? "border-brand bg-mint text-brand-dark" : "border-line bg-white hover:bg-mint")}>{t.label} ({n(t.match)})</Link>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No reviews here" action={<Link href="/buildings" className={btn("primary")}>Browse buildings</Link>}>Visit a building page and use &ldquo;Add a review&rdquo; to share your experience.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold">{r.building?.name}</h2>
                    <p className="text-xs text-muted">Visited {fmtDate(r.visitDate)} · Your rating: {r.rating}/5</p>
                  </div>
                  <div className="flex items-center gap-2"><Stars value={r.rating} /><Badge tone={TONE[r.status]}>{LABEL[r.status]}</Badge></div>
                </div>
                {r.title && <p className="mt-2 text-sm font-semibold">{r.title}</p>}
                <p className="mt-1 line-clamp-3 text-sm text-navy/85">{r.body}</p>
                {r.status === "REJECTED" && r.moderatorNote && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-800">Moderator: {r.moderatorNote}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                  {r.status === "APPROVED" && <Link className="font-semibold text-brand hover:underline" href={`/buildings/${r.buildingId}?tab=reviews`}>View published review</Link>}
                  {r.status === "PENDING" && <Link className="font-semibold text-brand hover:underline" href={`/my-reviews/${r.id}/edit`}>Edit pending review</Link>}
                  {r.status === "REJECTED" && <Link className="font-semibold text-brand hover:underline" href={`/my-reviews/${r.id}/edit`}>Revise and resubmit</Link>}
                  <RemoveReview id={r.id} label={r.status === "PENDING" ? "Withdraw review" : r.status === "APPROVED" ? "Remove review" : "Delete review"} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
