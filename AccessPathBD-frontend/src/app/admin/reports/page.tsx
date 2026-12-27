import type { Metadata } from "next";
import Link from "next/link";
import { Search, Hourglass } from "lucide-react";
import { Alert, btn, Card, cx, EmptyState, PageHeader, Pagination, StatCard } from "@/components/ui";
import { ModerationBadge } from "@/components/domain";
import { serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate, timeAgo } from "@/lib/format";
import { FEATURE_LABEL, reportCode } from "@/lib/labels";
import type { Paginated, Report } from "@/lib/types";

export const metadata: Metadata = { title: "Report queue" };

const TABS = [
  { id: "ALL", label: "All" },
  { id: "PENDING", label: "Pending" },
  { id: "NEEDS_CLARIFICATION", label: "Needs information" },
  { id: "APPROVED", label: "Approved" },
  { id: "REJECTED", label: "Rejected" },
];

const total = (s: string) => safe(() => serverFetch<Paginated<Report>>(`/admin/reports?status=${s}&limit=1`)).then((r) => r?.meta.total ?? 0);

export default async function QueuePage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { status = "PENDING", q = "", page = "1" } = await searchParams;
  const [list, all, pending, needs, approved, rejected] = await Promise.all([
    safe(() => serverFetch<Paginated<Report>>(`/admin/reports?status=${status}&page=${page}&limit=10`)),
    total("ALL"), total("PENDING"), total("NEEDS_CLARIFICATION"), total("APPROVED"), total("REJECTED"),
  ]);
  const counts: Record<string, number> = { ALL: all, PENDING: pending, NEEDS_CLARIFICATION: needs, APPROVED: approved, REJECTED: rejected };
  const needle = q.trim().toLowerCase();
  const rows = (list?.data ?? []).filter((r) => !needle || [r.building?.name, r.featureType && FEATURE_LABEL[r.featureType], reportCode(r.id), r.submittedBy?.fullName].join(" ").toLowerCase().includes(needle));
  const oldest = status === "PENDING" ? list?.data[0] : undefined;

  return (
    <>
      <PageHeader title="Report Queue" subtitle="Review community reports and keep building information accurate." />
      {!list && <Alert tone="warning" title="Can't reach the server" className="mb-4">The queue could not be loaded.</Alert>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard value={all} label="Total reports" />
        <StatCard value={pending} label="Pending review" />
        <StatCard value={needs} label="Waiting for contributor" />
        <StatCard value={approved + rejected} label="Resolved" />
      </div>

      <div role="tablist" aria-label="Filter by status" className="mt-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.id} href={`/admin/reports?status=${t.id}`} aria-current={status === t.id ? "page" : undefined}
            className={cx("rounded-full border px-3 py-1 text-xs font-semibold", status === t.id ? "border-brand bg-brand text-white" : "border-line bg-white hover:bg-mint")}>
            {t.label} {counts[t.id]}
          </Link>
        ))}
      </div>

      <form role="search" className="relative mt-3 max-w-md">
        <input type="hidden" name="status" value={status} />
        <label htmlFor="q" className="sr-only">Search reports</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input id="q" name="q" defaultValue={q} placeholder="Building, issue, contributor or report ID" className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
      </form>

      {oldest && (
        <Alert tone="warning" className="mt-4" title={`Oldest report: ${timeAgo(oldest.submittedAt)} waiting`}>
          {oldest.building?.name} is first in the queue. Review older reports before newer ones so nothing waits too long.
        </Alert>
      )}

      <Card className="mt-4 overflow-x-auto">
        {rows.length === 0 ? (
          <div className="p-4"><EmptyState title="Nothing here">{status === "PENDING" ? "The review queue is empty. Nice work." : "No reports match this view."}</EmptyState></div>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs text-muted">
              <tr>{["Building", "Report / type", "Submitted", "Evidence", "Contributor", "Status", ""].map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold">{r.building?.name}</td>
                  <td className="p-3"><span className="block">{r.featureType && FEATURE_LABEL[r.featureType]}</span><span className="text-xs text-muted">{reportCode(r.id)}</span></td>
                  <td className="p-3"><span className="block">{fmtDate(r.submittedAt)}</span><span className="flex items-center gap-1 text-xs text-muted"><Hourglass className="h-3 w-3" aria-hidden />{timeAgo(r.submittedAt)}</span></td>
                  <td className="p-3 text-muted">{r.evidence.length ? `${r.evidence.length} photo${r.evidence.length > 1 ? "s" : ""}` : "No files"}</td>
                  <td className="p-3 text-muted">{r.submittedBy?.fullName}</td>
                  <td className="p-3"><ModerationBadge status={r.moderationStatus} /></td>
                  <td className="p-3 text-right"><Link href={`/admin/reports/${r.id}`} className={btn(r.moderationStatus === "PENDING" ? "primary" : "outline", "sm")}>{r.moderationStatus === "PENDING" ? "Review" : "View"}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {list && <Pagination meta={list.meta} basePath="/admin/reports" params={{ status, q }} />}
    </>
  );
}
