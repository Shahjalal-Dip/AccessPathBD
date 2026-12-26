import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Alert, btn, Card, cx, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { ModerationBadge } from "@/components/domain";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate } from "@/lib/format";
import { FEATURE_LABEL, MODERATION_LABEL, reportCode } from "@/lib/labels";
import type { ModerationStatus, Paginated, Report } from "@/lib/types";

export const metadata: Metadata = { title: "My reports" };

const TABS: { id: string; label: string; match?: ModerationStatus }[] = [
  { id: "all", label: "All" },
  { id: "needs", label: "Needs information", match: "NEEDS_CLARIFICATION" },
  { id: "pending", label: "Pending", match: "PENDING" },
  { id: "approved", label: "Approved", match: "APPROVED" },
  { id: "rejected", label: "Rejected", match: "REJECTED" },
];

export default async function MyReportsPage({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string }> }) {
  await requireUser(undefined, "/my-reports");
  const { tab = "all", q = "" } = await searchParams;
  const res = await safe(() => serverFetch<Paginated<Report>>("/reports/mine?limit=100"));
  const all = res?.data ?? [];
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];
  const needle = q.trim().toLowerCase();
  const shown = all
    .filter((r) => !active.match || r.moderationStatus === active.match)
    .filter((r) => !needle || [r.building?.name, r.featureType && FEATURE_LABEL[r.featureType], reportCode(r.id)].join(" ").toLowerCase().includes(needle));
  const n = (s?: ModerationStatus) => (s ? all.filter((r) => r.moderationStatus === s).length : all.length);

  return (
    <>
      <PageHeader title="My Reports" subtitle="Track your submissions and respond to moderation requests." action={<Link href="/report" className={btn("primary")}><Plus className="h-4 w-4" aria-hidden /> New report</Link>} />
      {!res && <Alert tone="warning" title="Can't reach the server" className="mb-4">Your reports could not be loaded.</Alert>}

      <div className="grid grid-cols-3 gap-3">
        <StatCard value={all.length} label="Reports submitted" />
        <StatCard value={n("NEEDS_CLARIFICATION")} label="Needs information" />
        <StatCard value={n("PENDING")} label="Pending review" />
      </div>

      <form role="search" className="relative mt-5">
        <input type="hidden" name="tab" value={tab} />
        <label htmlFor="q" className="sr-only">Search reports</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input id="q" name="q" defaultValue={q} placeholder="Search by building, issue or report ID" className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
      </form>

      <div role="tablist" aria-label="Filter reports" className="mt-3 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.id} href={`/my-reports?tab=${t.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`} aria-current={t.id === active.id ? "page" : undefined}
            className={cx("rounded-full border px-3 py-1 text-xs font-semibold", t.id === active.id ? "border-brand bg-mint text-brand-dark" : "border-line bg-white hover:bg-mint")}>
            {t.label} ({n(t.match)})
          </Link>
        ))}
      </div>

      <div className="mt-4">
        {shown.length === 0 ? (
          <EmptyState title={all.length ? "No reports match" : "You haven't submitted any reports yet"} action={!all.length && <Link href="/report" className={btn("primary")}>Submit your first report</Link>}>
            {all.length ? "Try another filter or search term." : "Reports you submit will appear here with their moderation status."}
          </EmptyState>
        ) : (
          <Card>
            <ul className="divide-y divide-line">
              {shown.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{r.building?.name}</p>
                    <p className="text-xs text-muted">{reportCode(r.id)}</p>
                    <p className="mt-1 text-sm">{r.featureType && FEATURE_LABEL[r.featureType]} · {fmtDate(r.submittedAt)}</p>
                    <p className="line-clamp-1 text-xs text-muted">{r.description}</p>
                  </div>
                  <ModerationBadge status={r.moderationStatus} />
                  <Link href={`/my-reports/${r.id}`} className={btn("outline", "sm")} aria-label={`View details for ${reportCode(r.id)}, ${MODERATION_LABEL[r.moderationStatus]}`}>View details</Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
        <p className="mt-3 text-xs text-muted">Newest submissions first. Approval means the report was accepted; building facts are updated only by the verification rules.</p>
      </div>
    </>
  );
}
