import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert, Card } from "@/components/ui";
import { BuildingForm } from "@/components/BuildingForm";
import { FeatureStatusBadge, VerificationBadge } from "@/components/domain";
import { ApiError, requireUser, serverFetch } from "@/lib/server/api";
import { coverSrc, fmtDate } from "@/lib/format";
import { CoverUpload } from "@/components/CoverUpload";
import { FEATURE_LABEL } from "@/lib/labels";
import type { Building } from "@/lib/types";

export const metadata: Metadata = { title: "Edit building" };

export default async function EditBuildingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  await requireUser(["ADMIN"], `/admin/buildings/${id}/edit`);
  let b: Building;
  try {
    b = await serverFetch<Building>(`/buildings/${id}`);
  } catch (e) {
    if (e instanceof ApiError && [400, 404].includes(e.status)) notFound();
    throw e;
  }
  return (
    <>
      <Link href="/admin/buildings" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> Building management</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">Edit Building</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Update {b.name} while preserving earlier facts and evidence.</p>
      {created && <Alert tone="success" title="Building created" className="mb-5">Now add a cover photo below (optional). Accessibility features fill in as reports are approved.</Alert>}

      <h2 className="mb-1 text-lg font-bold">Cover photo</h2>
      <p className="mb-3 text-sm text-muted">Shown on the building page, in lists and in Saved Buildings.</p>
      <Card className="mb-8 p-6"><CoverUpload buildingId={b.id} buildingName={b.name} currentSrc={coverSrc(b.coverImageUrl)} /></Card>

      <h2 className="mb-3 text-lg font-bold">Building details</h2>
      <Card className="p-6"><BuildingForm building={b} /></Card>

      <h2 className="mb-1 mt-8 text-lg font-bold">Accessibility features (read-only)</h2>
      <Alert className="mb-3" title="These cannot be edited directly">They are calculated from approved reports, so the record always shows where a fact came from. To change one, review a report on the Report Queue.</Alert>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs text-muted"><tr><th className="p-3 font-semibold">Feature</th><th className="p-3 font-semibold">Status</th><th className="p-3 font-semibold">Trust</th><th className="p-3 font-semibold">Last observed</th></tr></thead>
          <tbody className="divide-y divide-line">
            {b.features.map((f) => (
              <tr key={f.id}><td className="p-3 font-semibold">{FEATURE_LABEL[f.featureType]}</td><td className="p-3"><FeatureStatusBadge status={f.status} /></td><td className="p-3"><VerificationBadge status={f.verificationStatus} /></td><td className="p-3 text-muted">{fmtDate(f.lastObservedAt)}</td></tr>
            ))}
            {!b.features.length && <tr><td colSpan={4} className="p-6 text-center text-muted">No feature records yet.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  );
}
