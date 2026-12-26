import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert } from "@/components/ui";
import { ReportForm } from "@/components/ReportForm";
import { ApiError, requireUser, serverFetch } from "@/lib/server/api";
import { reportCode } from "@/lib/labels";
import type { Building, Paginated, Report } from "@/lib/types";

export const metadata: Metadata = { title: "Edit report" };

export default async function EditReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ uploadFailed?: string }> }) {
  const { id } = await params;
  const { uploadFailed } = await searchParams;
  await requireUser(undefined, `/my-reports/${id}/edit`);
  let r: Report;
  try {
    r = await serverFetch<Report>(`/reports/${id}`);
  } catch (e) {
    if (e instanceof ApiError && [400, 404].includes(e.status)) notFound();
    throw e;
  }
  if (r.moderationStatus !== "PENDING" && r.moderationStatus !== "NEEDS_CLARIFICATION") redirect(`/my-reports/${id}`);

  const ask = [...(r.verificationHistory ?? [])].reverse().find((v) => v.decision === "NEEDS_CLARIFICATION");
  const buildings = (await serverFetch<Paginated<Building>>("/buildings?limit=100")).data;

  return (
    <>
      <Link href={`/my-reports/${id}`} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to report detail</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">Edit report</h1>
      <p className="mb-5 mt-1 text-sm text-muted">{reportCode(r.id)} · {r.moderationStatus === "NEEDS_CLARIFICATION" ? "Add the information requested by your moderator." : "Update your report while it waits for review."}</p>

      {uploadFailed && <Alert tone="error" title="Your report was saved, but the photos were not uploaded" className="mb-4">{uploadFailed} You can add them again below.</Alert>}
      {ask && <Alert tone="warning" title="Moderator request" className="mb-4">{ask.reason}</Alert>}

      <div className="rounded-xl border border-line bg-white p-6 shadow-card">
        <ReportForm buildings={buildings.map((b) => ({ id: b.id, name: b.name }))} report={r} />
      </div>
    </>
  );
}
