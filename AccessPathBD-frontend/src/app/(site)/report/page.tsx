import type { Metadata } from "next";
import { Accessibility } from "lucide-react";
import { Alert, Container } from "@/components/ui";
import { ReportForm } from "@/components/ReportForm";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import type { Building, FeatureType, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Report a problem" };

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ building?: string; feature?: string }> }) {
  const sp = await searchParams;
  await requireUser(undefined, `/report${sp.building ? `?building=${sp.building}` : ""}`);
  const list = await safe(() => serverFetch<Paginated<Building>>("/buildings?limit=100&sortBy=name&order=ASC"));

  return (
    <Container className="py-8">
      <h1 className="text-3xl font-bold">Report a Problem / Add Information</h1>
      <p className="mb-6 mt-1 text-muted">Help us keep the information accurate and up to date.</p>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border border-line bg-white p-6 shadow-card">
          {list ? (
            <ReportForm buildings={list.data.map((b) => ({ id: b.id, name: b.name }))} initial={{ buildingId: sp.building, featureType: sp.feature as FeatureType | undefined }} />
          ) : (
            <Alert tone="warning" title="Can't reach the server">Buildings could not be loaded. Please try again in a moment.</Alert>
          )}
        </div>
        <aside className="h-fit rounded-xl bg-mint p-6">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-brand shadow-card"><Accessibility className="h-5 w-5" aria-hidden /></span>
          <h2 className="mt-4 text-lg font-bold">Your contribution matters!</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy/80">Help other users by reporting issues, suggesting updates, or adding new information about building accessibility.</p>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-navy/80">
            <li>Report only what you saw yourself.</li>
            <li>Use the date you visited.</li>
            <li>A clear photo makes approval faster.</li>
          </ul>
        </aside>
      </div>
    </Container>
  );
}
