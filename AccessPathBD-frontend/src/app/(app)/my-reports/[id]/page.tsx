import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert, btn, Card } from "@/components/ui";
import { FeatureStatusBadge, ModerationBadge } from "@/components/domain";
import { EvidenceGrid, ReportTimeline } from "@/components/ReportParts";
import { WithdrawButton } from "@/components/WithdrawButton";
import { ApiError, requireUser, serverFetch } from "@/lib/server/api";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { FEATURE_LABEL, reportCode } from "@/lib/labels";
import type { Report } from "@/lib/types";

export const metadata: Metadata = { title: "Report detail" };

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(undefined, `/my-reports/${id}`);
  let r: Report;
  try {
    r = await serverFetch<Report>(`/reports/${id}`);
  } catch (e) {
    if (e instanceof ApiError && [400, 404].includes(e.status)) notFound();
    throw e;
  }
  const open = r.moderationStatus === "PENDING" || r.moderationStatus === "NEEDS_CLARIFICATION";
  const ask = [...(r.verificationHistory ?? [])].reverse().find((v) => v.decision === "NEEDS_CLARIFICATION");
  const rejection = [...(r.verificationHistory ?? [])].reverse().find((v) => v.decision === "REJECTED");

  return (
    <>
      <Link href="/my-reports" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to My Reports</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">Report detail / status</h1>
      <p className="mt-1 text-sm text-muted">{reportCode(r.id)} · {r.building?.name}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-bold">{r.featureType && FEATURE_LABEL[r.featureType]}</h2>
        <ModerationBadge status={r.moderationStatus} />
        <span className="text-xs text-muted">Submitted {fmtDateTime(r.submittedAt)}</span>
      </div>

      {r.moderationStatus === "NEEDS_CLARIFICATION" && (
        <Alert tone="warning" title={`More information requested${ask ? ` · ${fmtDate(ask.reviewedAt)}` : ""}`} className="mt-4">
          {ask?.reason} Your report has not been approved yet.
        </Alert>
      )}
      {r.moderationStatus === "REJECTED" && (
        <Alert tone="error" title="This report was not accepted" className="mt-4">{rejection?.reason}</Alert>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-bold">Original submission</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-muted">What you observed</dt><dd className="mt-1"><FeatureStatusBadge status={r.observationStatus} /></dd></div>
              <div><dt className="text-xs text-muted">Date observed</dt><dd className="mt-1 font-semibold">{fmtDate(r.observedAt)}</dd></div>
            </dl>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{r.description}</p>
            <p className="mt-3 text-xs text-muted">Contributor observation · Not a verified accessibility assessment</p>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-bold">Photo evidence · {r.evidence.length} attachment{r.evidence.length === 1 ? "" : "s"}</h2>
            <EvidenceGrid evidence={r.evidence} />
            <p className="mt-3 text-xs text-muted">Submitted evidence is visible to moderators. It does not establish verified facts on its own.</p>
          </Card>

          {open && (
            <Card className="p-5">
              <h2 className="font-bold">{r.moderationStatus === "NEEDS_CLARIFICATION" ? "You can correct this report" : "Need to change something?"}</h2>
              <p className="mt-1 text-sm text-muted">
                {r.moderationStatus === "NEEDS_CLARIFICATION"
                  ? "Editing is available because a moderator requested more information. Your update returns to moderation; approval is not automatic."
                  : "You can edit or withdraw this report while it is still waiting for review."}
              </p>
              <div className="mt-4 flex flex-wrap items-start gap-3">
                <Link href={`/my-reports/${r.id}/edit`} className={btn("primary")}>Edit report / Add information</Link>
                <Link href={`/buildings/${r.buildingId}`} className={btn("outline")}>View {r.building?.name}</Link>
              </div>
              <div className="mt-4 border-t border-line pt-4"><WithdrawButton reportId={r.id} /></div>
            </Card>
          )}
          {!open && <Link href={`/buildings/${r.buildingId}`} className={btn("outline", "md", "w-fit")}>View {r.building?.name}</Link>}
        </div>

        <div className="space-y-5">
          <ReportTimeline report={r} />
          <p className="text-xs text-muted">The original report always remains in your history when you submit a correction.</p>
        </div>
      </div>
    </>
  );
}
