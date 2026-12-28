import type { Metadata } from "next";
import Link from "next/link";
import { Alert, Card, PageHeader, StatCard } from "@/components/ui";
import { ModerationBadge } from "@/components/domain";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { FEATURE_LABEL, reportCode } from "@/lib/labels";
import type { Analytics, AuditLog, Paginated, Report } from "@/lib/types";

export const metadata: Metadata = { title: "Admin dashboard" };

const ACTION_TEXT: Record<string, string> = {
  REPORT_APPROVED: "Report approved", REPORT_REJECTED: "Report rejected", REPORT_NEEDS_CLARIFICATION: "Information requested",
  DISPUTE_RESOLVED: "Dispute resolved", BUILDING_CREATED: "Building created", BUILDING_UPDATED: "Building updated",
  USER_ROLE_CHANGED: "User role changed", USER_DEACTIVATED: "User deactivated", USER_ACTIVATED: "User activated",
  REPORT_SUBMITTED: "Report submitted",
};

export default async function AdminDashboard() {
  await requireUser(["ADMIN"], "/admin");
  const [a, recent, audit] = await Promise.all([
    safe(() => serverFetch<Analytics>("/admin/analytics")),
    safe(() => serverFetch<Paginated<Report>>("/admin/reports?status=ALL&limit=5")),
    safe(() => serverFetch<Paginated<AuditLog>>("/admin/audit-logs?limit=6")),
  ]);
  const totalReports = a ? Object.values(a.reportsByStatus).reduce((x, y) => x + y, 0) : 0;
  const f = a?.featuresByVerification ?? {};

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="Manage and verify building information and user reports." />
      {!a && <Alert tone="warning" title="Can't load analytics" className="mb-4">The server did not respond.</Alert>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard value={a?.totals.buildings ?? 0} label="Total buildings" />
        <StatCard value={f.VERIFIED ?? 0} label="Current features" />
        <StatCard value={a?.moderation.pending ?? 0} label="Pending review" />
        <StatCard value={totalReports} label="Total reports" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard value={f.STALE ?? 0} label="Outdated features" />
        <StatCard value={f.DISPUTED ?? 0} label="Disputed features" />
        <StatCard value={`${a?.coverage.percent ?? 0}%`} label="Buildings with current data" />
        <StatCard value={a?.moderation.avgHoursToDecision != null ? `${a.moderation.avgHoursToDecision}h` : "—"} label="Avg. time to decision" />
      </div>
      {a && a.moderation.pendingOver7Days > 0 && (
        <Alert tone="warning" title={`${a.moderation.pendingOver7Days} report${a.moderation.pendingOver7Days > 1 ? "s have" : " has"} waited over 7 days`} className="mt-4">
          <Link href="/admin/reports" className="font-semibold underline">Open the review queue</Link>
        </Alert>
      )}

      <div className="mb-3 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold">Recent Reports</h2>
        <Link href="/admin/reports" className="text-sm font-semibold text-brand hover:underline">View all →</Link>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs text-muted"><tr><th className="p-3 font-semibold">Building</th><th className="p-3 font-semibold">Issue</th><th className="p-3 font-semibold">Status</th><th className="p-3 font-semibold">Date</th></tr></thead>
          <tbody className="divide-y divide-line">
            {(recent?.data ?? []).map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="p-3"><Link className="font-semibold hover:text-brand" href={`/admin/reports/${r.id}`}>{r.building?.name}</Link></td>
                <td className="p-3 text-muted">{r.featureType && FEATURE_LABEL[r.featureType]} · {reportCode(r.id)}</td>
                <td className="p-3"><ModerationBadge status={r.moderationStatus} /></td>
                <td className="p-3 text-muted">{fmtDate(r.submittedAt)}</td>
              </tr>
            ))}
            {!recent?.data.length && <tr><td colSpan={4} className="p-6 text-center text-muted">No reports yet.</td></tr>}
          </tbody>
        </table>
      </Card>

      <h2 className="mb-3 mt-8 text-lg font-bold">Recent activity</h2>
      <Card>
        <ul className="divide-y divide-line">
          {(audit?.data ?? []).map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span>{ACTION_TEXT[l.action] ?? l.action}</span>
              <span className="text-xs text-muted">{fmtDateTime(l.createdAt)}</span>
            </li>
          ))}
          {!audit?.data.length && <li className="p-6 text-center text-sm text-muted">No activity yet.</li>}
        </ul>
      </Card>
    </>
  );
}
