import type { Metadata } from "next";
import { Suspense } from "react";
import { Alert, Container, EmptyState, Pagination } from "@/components/ui";
import { BuildingCard } from "@/components/domain";
import { BuildingToolbar, FilterSidebar } from "@/components/BuildingFilters";
import { serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import type { Building, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Buildings" };

type SP = Record<string, string | undefined>;
const KEYS = ["search", "category", "features", "verification", "sortBy", "order"] as const;

export default async function BuildingsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = new URLSearchParams({ limit: "8", page: sp.page ?? "1" });
  for (const k of KEYS) if (sp[k]) q.set(k, sp[k]!);
  const result = await safe(() => serverFetch<Paginated<Building>>(`/buildings?${q}`));

  const params: SP = Object.fromEntries(KEYS.map((k) => [k, sp[k]]));

  return (
    <Container className="py-8">
      <h1 className="text-3xl font-bold">Buildings</h1>
      <p className="mb-6 mt-1 text-muted">Explore accessible buildings in our campus and nearby public places.</p>

      <Suspense><BuildingToolbar /></Suspense>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <Suspense><FilterSidebar /></Suspense>

        <section aria-label="Results" aria-live="polite">
          {!result ? (
            <Alert tone="warning" title="Can't reach the server">Please try again in a moment.</Alert>
          ) : result.data.length === 0 ? (
            <EmptyState title="No buildings match these filters">Try removing a filter. Buildings only match when every selected feature is currently reported as available.</EmptyState>
          ) : (
            <>
              <p className="mb-3 text-sm text-muted">{result.meta.total} building{result.meta.total === 1 ? "" : "s"} found</p>
              <div className="space-y-3">{result.data.map((b) => <BuildingCard key={b.id} building={b} />)}</div>
              <Pagination meta={result.meta} basePath="/buildings" params={params} />
            </>
          )}
        </section>
      </div>
    </Container>
  );
}
