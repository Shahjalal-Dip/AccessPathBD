import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert, Card } from "@/components/ui";
import { FeatureStatusBadge, ModerationBadge, VerificationBadge } from "@/components/domain";
import { DecisionForm } from "@/components/DecisionForm";
import { EvidenceGrid } from "@/components/ReportParts";
import { ApiError, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { FEATURE_LABEL, MODERATION_LABEL, reportCode } from "@/lib/labels";
import type { FeatureView, Report } from "@/lib/types";

export const metadata: Metadata = { title: "Review report" };

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let r: Report;
  try {
    r = await serverFetch<Report>(`/reports/${id}`);
  } catch (e) {
    if (e instanceof ApiError && [400, 404].includes(e.status)) notFound();
    throw e;
  }
  const features = (await safe(() => serverFetch<FeatureView[]>(`/buildings/${r.buildingId}/features`))) ?? [];
  const current = features.find((f) => f.id === r.featureId);
  const pending = r.moderationStatus === "PENDING";

  return (
    <>
      <Link href="/admin/reports" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> Report queue</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">Evidence &amp; Report Review</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Check the evidence before recording a moderation decision.</p>

      <div className="space-y-5">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{r.building?.name}</h2>
              <p className="text-sm text-muted">{reportCode(r.id)} · {r.featureType && FEATURE_LABEL[r.featureType]} · Submitted {fmtDateTime(r.submittedAt)}</p>
              <p className="mt-1 text-sm">Contributor: <span className="font-semibold">{r.submittedBy?.fullName}</span></p>
            </div>
            <ModerationBadge status={r.moderationStatus} />
          </div>
          <blockquote className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-relaxed">{r.description}</blockquote>
          <Link href={`/buildings/${r.buildingId}?tab=features`} className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">View building →</Link>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-bold">Submitted evidence · {r.evidence.length} photo{r.evidence.length === 1 ? "" : "s"}</h2>
          <EvidenceGrid evidence={r.evidence} empty="The contributor did not attach any photos. Consider asking for one if the claim is important." />
          <p className="mt-3 text-xs text-muted">Photos show a moment in time. They do not by themselves prove a route is step-free or a measurement is correct.</p>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-bold">Current record vs. proposed observation</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-xs text-muted"><tr><th className="py-2 font-semibold">Field</th><th className="py-2 font-semibold">Current record</th><th className="py-2 font-semibold">Proposed by contributor</th></tr></thead>
              <tbody className="divide-y divide-line">
                <tr><td className="py-3 font-semibold">Availability</td><td className="py-3"><FeatureStatusBadge status={current?.status ?? "UNKNOWN"} /></td><td className="py-3"><FeatureStatusBadge status={r.observationStatus} /></td></tr>
                <tr><td className="py-3 font-semibold">Trust level</td><td className="py-3">{current && <VerificationBadge status={current.verificationStatus} />}</td><td className="py-3 text-muted">Becomes current if approved</td></tr>
                <tr><td className="py-3 font-semibold">Date observed</td><td className="py-3 text-muted">{fmtDate(current?.lastObservedAt)}</td><td className="py-3">{fmtDate(r.observedAt)}</td></tr>
              </tbody>
            </table>
          </div>
          <Alert className="mt-4" title="What approval does">
            Approving makes this the newest verified observation for the feature. If another approved report from the last 30 days disagrees, the feature becomes <b>Disputed</b> and you will resolve it on the Verification page. Nothing is overwritten: the old record stays in history.
          </Alert>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-bold">History</h2>
          <ol className="space-y-3 text-sm">
            <li><span className="font-semibold">Submitted</span> <span className="text-muted">· {fmtDateTime(r.submittedAt)}</span></li>
            {(r.verificationHistory ?? []).map((v) => (
              <li key={v.id}>
                <span className="font-semibold">{v.decision === "NEEDS_CLARIFICATION" ? "Information requested" : v.decision.charAt(0) + v.decision.slice(1).toLowerCase()}</span>
                <span className="text-muted"> · {fmtDateTime(v.reviewedAt)} · {v.reviewedBy?.fullName}</span>
                {v.reason && <p className="text-muted">{v.reason}</p>}
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-5">
          <h2 className="mb-1 font-bold">Record a decision</h2>
          {pending ? (
            <>
              <p className="mb-4 text-sm text-muted">Choose an outcome and give a clear reason. Nothing is approved or changed until you confirm.</p>
              <DecisionForm reportId={r.id} buildingId={r.buildingId} />
            </>
          ) : (
            <Alert tone="info" title={`Already decided: ${MODERATION_LABEL[r.moderationStatus]}`}>
              Decisions are permanent history. If a contributor responds to an information request, the report returns to Pending.
            </Alert>
          )}
        </Card>
      </div>
    </>
  );
}
