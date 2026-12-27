import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, FileText, MessageSquare, CheckCircle2, XCircle, Plus, Building2 } from "lucide-react";
import { Alert, btn, Card, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { ModerationBadge } from "@/components/domain";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate } from "@/lib/format";
import { FEATURE_LABEL } from "@/lib/labels";
import type { ModerationStatus, Paginated, Report } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

const ICON: Partial<Record<ModerationStatus, React.ReactNode>> = {
  PENDING: <span className="grid h-9 w-9 place-items-center rounded-full bg-sky-tag text-sky-ink"><Clock className="h-4 w-4" /></span>,
  APPROVED: <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-light text-brand"><CheckCircle2 className="h-4 w-4" /></span>,
  REJECTED: <span className="grid h-9 w-9 place-items-center rounded-full bg-red-100 text-red-600"><XCircle className="h-4 w-4" /></span>,
  NEEDS_CLARIFICATION: <span className="grid h-9 w-9 place-items-center rounded-full bg-amber-100 text-amber-700"><MessageSquare className="h-4 w-4" /></span>,
};

export default async function DashboardPage() {
  const user = await requireUser();
  // Staff do not have a personal dashboard: send them to their real home instead of an empty one
  if (user.role === "ADMIN") redirect("/admin");
  if (user.role === "MODERATOR") redirect("/admin/reports");
  const res = await safe(() => serverFetch<Paginated<Report>>("/reports/mine?limit=100"));
  const reports = res?.data ?? [];
  const count = (s: ModerationStatus) => reports.filter((r) => r.moderationStatus === s).length;
  const needsInfo = reports.filter((r) => r.moderationStatus === "NEEDS_CLARIFICATION");

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Here's an overview of your activity on AccessPath BD." action={<Link href="/report" className={btn("primary")}><Plus className="h-4 w-4" aria-hidden /> New report</Link>} />
      {!res && <Alert tone="warning" title="Can't reach the server" className="mb-4">Your reports could not be loaded.</Alert>}
      {!user.emailVerifiedAt && (
        <Alert tone="warning" title="Please verify your email" className="mb-4">We sent you a link. <Link className="font-semibold underline" href="/check-email">Resend it</Link> if you cannot find it.</Alert>
      )}

      {needsInfo.length > 0 && (
        <Alert tone="warning" title={`${needsInfo.length} report${needsInfo.length > 1 ? "s need" : " needs"} more information`} className="mb-4">
          A moderator asked for details. <Link className="font-semibold underline" href={`/my-reports/${needsInfo[0].id}`}>Open it</Link> to respond.
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard value={res?.meta.total ?? 0} label="Reports submitted" />
        <StatCard value={count("PENDING")} label="Pending review" />
        <StatCard value={count("NEEDS_CLARIFICATION")} label="Needs information" />
        <StatCard value={count("APPROVED")} label="Approved" />
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold">Recent Activity</h2>
      {reports.length === 0 ? (
        <EmptyState title={`Welcome, ${user.fullName.split(" ")[0]}!`} action={<Link href="/buildings" className={btn("primary")}><Building2 className="h-4 w-4" aria-hidden /> Browse buildings</Link>}>
          You have not submitted any reports yet. Find a building and tell us what you observed.
        </EmptyState>
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {reports.slice(0, 5).map((r) => (
              <li key={r.id}>
                <Link href={`/my-reports/${r.id}`} className="flex items-center gap-3 p-4 hover:bg-slate-50">
                  {ICON[r.moderationStatus] ?? <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500"><FileText className="h-4 w-4" /></span>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{r.featureType ? FEATURE_LABEL[r.featureType] : "Report"} at {r.building?.name}</p>
                    <p className="text-xs text-muted">{fmtDate(r.submittedAt)}</p>
                  </div>
                  <ModerationBadge status={r.moderationStatus} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
