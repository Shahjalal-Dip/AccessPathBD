import type { Metadata } from "next";
import { Camera, ClipboardEdit, ShieldCheck, TriangleAlert } from "lucide-react";
import { Card, Container } from "@/components/ui";
import { VerificationBadge } from "@/components/domain";
import type { VerificationStatus } from "@/lib/types";

export const metadata: Metadata = { title: "About" };

const STEPS = [
  { icon: ClipboardEdit, title: "Report a feature or change", text: "Choose a building and a specific feature. Describe what you observed, when you visited and what has changed." },
  { icon: Camera, title: "Attach useful evidence", text: "Add dated photos or clear descriptions. Show entrances, routes and facilities without exposing people or private spaces." },
  { icon: ShieldCheck, title: "Moderator review before updates", text: "A moderator checks the report and evidence, asks for details if needed, and accepts or rejects the proposed update." },
];

const MEANINGS: { status: VerificationStatus; text: string }[] = [
  { status: "VERIFIED", text: "A moderator approved a recent observation. Always read the particulars." },
  { status: "STALE", text: "The last check is no longer recent. Conditions may have changed and need rechecking." },
  { status: "DISPUTED", text: "Recent approved reports disagree. A moderator needs to decide which is right." },
  { status: "UNVERIFIED", text: "There is not enough approved evidence. Unknown does not mean unavailable." },
];

export default function AboutPage() {
  return (
    <Container className="py-8">
      <h1 className="text-3xl font-bold">About AccessPath BD</h1>
      <p className="mt-1 text-lg text-muted">Local accessibility information, with evidence and context.</p>

      <section className="mt-6 grid items-center gap-6 rounded-xl bg-mint p-6 md:grid-cols-[1fr_320px]">
        <div>
        <h2 className="text-lg font-bold">Campus and nearby public places</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/80">
          AccessPath BD is a feature-based directory for Bangladeshi university campuses and nearby public places. Browse buildings
          by the facilities you need, such as ramps, lifts and accessible toilets, instead of a single &ldquo;accessible&rdquo; score.
          Every fact has a date, evidence and a verification status, so you can judge how far to rely on it.
        </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cover.jpg" alt="Aerial view of a university campus with a spherical glass building, green-roofed halls and sports courts" className="h-48 w-full rounded-lg object-cover md:h-56" />
      </section>

      <h2 className="mb-3 mt-10 text-xl font-bold">How information is updated</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="p-5">
            <Icon className="h-6 w-6 text-brand" aria-hidden />
            <h3 className="mt-3 font-bold">{title}</h3>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </Card>
        ))}
      </div>

      <h2 className="mb-1 mt-10 text-xl font-bold">What verification means</h2>
      <p className="mb-3 text-sm text-muted">Evidence status is separate from feature availability. A current record may confirm that a feature is unavailable.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MEANINGS.map((m) => (
          <Card key={m.status} className="p-4">
            <VerificationBadge status={m.status} />
            <p className="mt-3 text-sm text-muted">{m.text}</p>
          </Card>
        ))}
      </div>

      <div role="note" className="mt-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div>
          <p className="font-bold">Verification is not a safety guarantee</p>
          <p className="mt-1">Review of evidence is not an accessibility certification, inspection or promise of safe access. Confirm current conditions with the venue before travelling, especially when a particular feature is essential.</p>
        </div>
      </div>

      <Card className="mt-6 p-6">
        <h2 className="text-lg font-bold">Important limitations</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>Facilities can change, close or be temporarily blocked.</li>
          <li>Photos may not show slopes, dimensions or a complete route.</li>
          <li>Access needs differ; this site records observable features, not whether a place suits you personally.</li>
          <li>Coverage is local and incomplete. This is not a national inventory.</li>
        </ul>
      </Card>
    </Container>
  );
}
