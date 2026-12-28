import type { Metadata } from "next";
import { Alert, Card, EmptyState, PageHeader, Pagination } from "@/components/ui";
import { FeatureStatusBadge, VerificationBadge } from "@/components/domain";
import { ResolveDispute } from "@/components/ResolveDispute";
import { EvidenceGrid } from "@/components/ReportParts";
import { serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate } from "@/lib/format";
import { FEATURE_LABEL, reportCode } from "@/lib/labels";
import type { Building, Dispute, Paginated, Report } from "@/lib/types";

export const metadata: Metadata = { title: "Verification" };

export default async function VerificationPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page = "1" } = await searchParams;
  const res = await safe(() => serverFetch<Paginated<Dispute>>(`/admin/disputes?page=${page}&limit=5`));
  const names = new Map<string, string>();
  await Promise.all((res?.data ?? []).map(async (d) => {
    const b = await safe(() => serverFetch<Building>(`/buildings/${d.feature.buildingId}`));
    if (b) names.set(d.feature.buildingId, b.name);
  }));
  // The dispute payload lacks photos, so load each conflicting report's evidence
  const evidence = new Map<string, Report["evidence"]>();
  await Promise.all((res?.data ?? []).flatMap((d) => d.conflictingReports).map(async (cr) => {
    const full = await safe(() => serverFetch<Report>(`/reports/${cr.id}`));
    if (full) evidence.set(cr.id, full.evidence);
  }));

  return (
    <>
      <PageHeader title="Verification" subtitle="Resolve features where recent approved reports contradict each other." />
      <Alert className="mb-5" title="How disputes work">
        When two approved reports from about the same time disagree, the feature is shown as Disputed and is never presented as verified. Pick the report you trust. The others are kept in history as &ldquo;superseded&rdquo;, not deleted.
      </Alert>
      {!res ? <Alert tone="warning" title="Can't reach the server" /> : res.data.length === 0 ? (
        <EmptyState title="No disputes">All features are consistent. Disputes appear here when approved reports disagree.</EmptyState>
      ) : (
        <div className="space-y-5">
          {res.data.map((d) => (
            <Card key={d.feature.id} className="p-5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold">{names.get(d.feature.buildingId) ?? "Building"} · {FEATURE_LABEL[d.feature.featureType]}</h2>
                <VerificationBadge status="DISPUTED" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {d.conflictingReports.map((cr) => (
                  <div key={cr.id} className="rounded-lg border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <FeatureStatusBadge status={cr.observationStatus} />
                      <span className="text-xs text-muted">Observed {fmtDate(cr.observedAt)} · {reportCode(cr.id)}</span>
                    </div>
                    <p className="mt-2 text-sm">{cr.description}</p>
                    <div className="mt-3"><EvidenceGrid evidence={evidence.get(cr.id) ?? []} empty="No photos." /></div>
                    <ResolveDispute featureId={d.feature.id} reportId={cr.id} />
                  </div>
                ))}
              </div>
            </Card>
          ))}
          <Pagination meta={res.meta} basePath="/admin/verification" params={{}} />
        </div>
      )}
    </>
  );
}
