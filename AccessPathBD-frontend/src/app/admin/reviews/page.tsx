import type { Metadata } from "next";
import Link from "next/link";
import { Alert, Badge, Card, cx, EmptyState, PageHeader, Pagination } from "@/components/ui";
import { ReviewDecision } from "@/components/ReviewDecision";
import { Stars } from "@/components/Stars";
import { serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate } from "@/lib/format";
import { FEATURE_LABEL } from "@/lib/labels";
import type { Paginated, Review } from "@/lib/types";

export const metadata: Metadata = { title: "Review moderation" };

const TABS = [["PENDING", "Pending"], ["APPROVED", "Published"], ["REJECTED", "Not published"], ["ALL", "All"]];
const TONE = { APPROVED: "green", PENDING: "blue", REJECTED: "red" } as const;

export default async function ReviewQueuePage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const { status = "PENDING", page = "1" } = await searchParams;
  const res = await safe(() => serverFetch<Paginated<Review>>(`/admin/reviews?status=${status}&page=${page}&limit=10`));
  return (
    <>
      <PageHeader title="Review Moderation" subtitle="Check visitor reviews against the community guidelines before they are published." />
      <Alert className="mb-4" title="Moderation checks content, not facts">Reviews are opinions. Publish unless a review contains personal details, harassment, advertising or unsupported safety claims. Always explain a refusal so the author can fix it.</Alert>
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => <Link key={id} href={`/admin/reviews?status=${id}`} aria-current={status === id ? "page" : undefined} className={cx("rounded-full border px-3 py-1 text-xs font-semibold", status === id ? "border-brand bg-brand text-white" : "border-line bg-white hover:bg-mint")}>{label}</Link>)}
      </div>
      {!res ? <Alert tone="warning" title="Can't reach the server" /> : res.data.length === 0 ? (
        <EmptyState title="Nothing here">{status === "PENDING" ? "No reviews are waiting for moderation." : "No reviews match this view."}</EmptyState>
      ) : (
        <ul className="space-y-3">
          {res.data.map((r) => (
            <li key={r.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold">{r.building?.name}</h2>
                    <p className="text-xs text-muted">By {typeof r.author === "object" ? r.author.fullName : r.author} · Visited {fmtDate(r.visitDate)} · Submitted {fmtDate(r.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2"><Stars value={r.rating} /><Badge tone={TONE[r.status]}>{r.status === "REJECTED" ? "Not published" : r.status === "APPROVED" ? "Published" : "Pending"}</Badge></div>
                </div>
                {r.title && <p className="mt-2 text-sm font-semibold">{r.title}</p>}
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{r.body}</p>
                {r.featuresUsed.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{r.featuresUsed.map((f) => <Badge key={f} tone="blue">{FEATURE_LABEL[f]}</Badge>)}</div>}
                {r.status === "REJECTED" && r.moderatorNote && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-800">Note sent to author: {r.moderatorNote}</p>}
                {r.status === "PENDING" && <ReviewDecision id={r.id} />}
              </Card>
            </li>
          ))}
        </ul>
      )}
      {res && <Pagination meta={res.meta} basePath="/admin/reviews" params={{ status }} />}
    </>
  );
}
