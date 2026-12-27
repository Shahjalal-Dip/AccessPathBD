import { CheckCircle2, CircleDot, MessageSquare, XCircle, Ban, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import { evidenceSrc, fmtBytes, fmtDateTime } from "@/lib/format";
import type { Evidence, Report } from "@/lib/types";

export function EvidenceGrid({ evidence, empty = "No photos were attached." }: { evidence: Evidence[]; empty?: string }) {
  if (!evidence.length) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {evidence.map((e) => (
        <li key={e.id} className="text-xs">
          <a href={evidenceSrc(e.url)} target="_blank" rel="noopener noreferrer" aria-label={`Open full photo ${e.originalName}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={evidenceSrc(e.url)} alt={e.originalName} loading="lazy" className="h-40 w-full rounded-lg object-cover" />
          </a>
          <p className="mt-1 truncate font-semibold">{e.originalName}</p>
          <p className="text-muted">{fmtBytes(e.sizeBytes)} · Added {fmtDateTime(e.uploadedAt)}</p>
        </li>
      ))}
    </ul>
  );
}

interface Event { icon: ReactNode; title: string; note?: string | null; when?: string | null; current?: boolean }

/** Builds the "Report timeline" from the report and its append-only verification history. */
export function ReportTimeline({ report }: { report: Report }) {
  const events: Event[] = [
    { icon: <CheckCircle2 className="h-4 w-4 text-brand" />, title: "Report submitted", when: report.submittedAt },
  ];
  for (const v of report.verificationHistory ?? []) {
    if (v.decision === "APPROVED") events.push({ icon: <CheckCircle2 className="h-4 w-4 text-brand" />, title: "Approved by a moderator", note: v.reason, when: v.reviewedAt });
    else if (v.decision === "REJECTED") events.push({ icon: <XCircle className="h-4 w-4 text-red-500" />, title: "Rejected", note: v.reason, when: v.reviewedAt });
    else if (v.decision === "NEEDS_CLARIFICATION") events.push({ icon: <MessageSquare className="h-4 w-4 text-amber-500" />, title: "Information requested", note: v.reason, when: v.reviewedAt });
    else events.push({ icon: <Ban className="h-4 w-4 text-slate-400" />, title: "Replaced after a dispute was resolved", note: v.reason, when: v.reviewedAt });
  }
  if (report.moderationStatus === "WITHDRAWN") events.push({ icon: <Ban className="h-4 w-4 text-slate-400" />, title: "Withdrawn by the contributor" });
  if (report.moderationStatus === "PENDING") events.push({ icon: <Clock className="h-4 w-4 text-sky-ink" />, title: "Awaiting moderator review", current: true });
  if (report.moderationStatus === "NEEDS_CLARIFICATION") events.push({ icon: <CircleDot className="h-4 w-4 text-amber-500" />, title: "Waiting for your update", current: true });

  return (
    <Card className="p-5">
      <h2 className="font-bold">Report timeline</h2>
      <ol className="mt-4 space-y-4">
        {events.map((e, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="mt-0.5 shrink-0">{e.icon}</span>
            <div>
              <p className={e.current ? "font-bold" : "font-semibold"}>{e.title}</p>
              {e.note && <p className="text-xs text-muted">{e.note}</p>}
              {e.when && <p className="text-xs text-muted">{fmtDateTime(e.when)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
