import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Info } from "lucide-react";
import { Alert, btn, Card, Container } from "@/components/ui";
import { ModerationBadge } from "@/components/domain";
import { requireUser, serverFetch } from "@/lib/server/api";
import { fmtDateTime } from "@/lib/format";
import { FEATURE_LABEL, reportCode } from "@/lib/labels";
import type { Report } from "@/lib/types";

export const metadata: Metadata = { title: "Report submitted" };

const NEXT_STEPS = [
  ["Moderation review", "A moderator checks the description and photo evidence."],
  ["Clarification if needed", "Follow the report status for any request for more information."],
  ["Separate verification", "Only checked and accepted information updates the building."],
];

export default async function SubmittedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(undefined, `/report/submitted/${id}`);
  const r = await serverFetch<Report>(`/reports/${id}`);

  return (
    <Container className="py-8">
      <h1 className="text-3xl font-bold">Report submitted</h1>
      <p className="mb-6 mt-1 text-muted">Thank you, {user.fullName.split(" ")[0]}. Your contribution helps make campus information more useful.</p>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-9 w-9 text-brand" aria-hidden />
            <div>
              <h2 className="text-lg font-bold">We&apos;ve received your report</h2>
              <p className="text-xs text-muted">Submitted {fmtDateTime(r.submittedAt)}</p>
            </div>
          </div>
          <div className="mt-5 rounded-lg bg-slate-50 p-4 text-sm">
            <p className="font-semibold">Report ID: {reportCode(r.id)}</p>
            <p className="mt-1">{r.building?.name} · {r.featureType && FEATURE_LABEL[r.featureType]}</p>
            <p className="mt-1 line-clamp-2 text-muted">{r.description}</p>
            <div className="mt-2"><ModerationBadge status={r.moderationStatus} /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/my-reports/${r.id}`} className={btn("primary")}>View report status</Link>
            <Link href="/buildings" className={btn("outline")}>Browse building directory</Link>
          </div>
          <Link href="/my-reports" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">See all my reports →</Link>
          <Alert className="mt-5" title="Submitted does not mean verified">
            This report is waiting for moderation. Submitting it does not automatically change the building&apos;s accessibility facts.
          </Alert>
        </Card>
        <aside className="h-fit rounded-xl bg-mint p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Info className="h-5 w-5 text-brand" aria-hidden /> What happens next?</h2>
          <ol className="mt-4 space-y-4">
            {NEXT_STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-3 text-sm">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
                <span><span className="block font-bold">{t}</span><span className="text-muted">{d}</span></span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </Container>
  );
}
