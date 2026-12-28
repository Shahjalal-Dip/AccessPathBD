import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Alert, btn, Card, EmptyState, PageHeader, Pagination, StatCard } from "@/components/ui";
import { BuildingThumb, VerificationBadge, summarizeVerification } from "@/components/domain";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { coverSrc, fmtDate } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { Analytics, Building, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Building management" };

export default async function BuildingsAdminPage({ searchParams }: { searchParams: Promise<{ search?: string; category?: string; page?: string }> }) {
  await requireUser(["ADMIN"], "/admin/buildings");
  const sp = await searchParams;
  const q = new URLSearchParams({ limit: "10", page: sp.page ?? "1" });
  if (sp.search) q.set("search", sp.search);
  if (sp.category) q.set("category", sp.category);
  const [list, a] = await Promise.all([
    safe(() => serverFetch<Paginated<Building>>(`/buildings?${q}`)),
    safe(() => serverFetch<Analytics>("/admin/analytics")),
  ]);
  const f = a?.featuresByVerification ?? {};

  return (
    <>
      <PageHeader title="Building Management" subtitle="Maintain building records, evidence and verification history." action={<Link href="/admin/buildings/new" className={btn("primary")}><Plus className="h-4 w-4" aria-hidden /> Create building</Link>} />
      {!list && <Alert tone="warning" title="Can't reach the server" className="mb-4" />}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard value={a?.totals.buildings ?? list?.meta.total ?? 0} label="Total buildings" />
        <StatCard value={f.VERIFIED ?? 0} label="Current features" />
        <StatCard value={f.STALE ?? 0} label="Outdated features" />
        <StatCard value={f.UNVERIFIED ?? 0} label="Not yet verified" />
      </div>
      <Alert className="mt-4" title="Verification and freshness are separate">A feature is shown as Outdated when its last verified observation is older than {a?.rules.freshnessDays ?? 90} days. Editing a building never changes verification: only approved reports do.</Alert>

      <form role="search" className="mt-4 flex flex-wrap gap-2">
        <label htmlFor="s" className="sr-only">Search buildings</label>
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input id="s" name="search" defaultValue={sp.search} placeholder="Name or address" className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
        </div>
        <label htmlFor="c" className="sr-only">Category</label>
        <select id="c" name="category" defaultValue={sp.category ?? ""} className="h-10 rounded-lg border border-line bg-white px-3 text-sm">
          <option value="">All categories</option>
          {Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className={btn("navy")}>Filter</button>
      </form>

      <Card className="mt-4 overflow-x-auto">
        {!list?.data.length ? (
          <div className="p-4"><EmptyState title="No buildings found" action={<Link href="/admin/buildings/new" className={btn("primary")}>Create the first building</Link>} /></div>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs text-muted"><tr>{["Building", "Category", "Verification", "Last verified", "Actions"].map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {list.data.map((b) => {
                const last = b.features.map((x) => x.lastVerifiedAt).filter(Boolean).sort().pop();
                return (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="p-3"><div className="flex items-center gap-3"><BuildingThumb category={b.category} cover={coverSrc(b.coverImageUrl)} className="h-10 w-14 shrink-0 rounded-md" /><div><span className="block font-semibold">{b.name}</span><span className="text-xs text-muted">{b.coverImageUrl ? "Has cover photo · " : ""}{b.features.length} feature record{b.features.length === 1 ? "" : "s"}</span></div></div></td>
                    <td className="p-3 text-muted">{CATEGORY_LABEL[b.category]}</td>
                    <td className="p-3"><VerificationBadge status={summarizeVerification(b.features)} /></td>
                    <td className="p-3 text-muted">{fmtDate(last)}</td>
                    <td className="space-x-3 p-3"><Link className="font-semibold text-brand hover:underline" href={`/admin/buildings/${b.id}/edit`}>Edit</Link><Link className="font-semibold text-brand hover:underline" href={`/buildings/${b.id}`}>View</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
      {list && <Pagination meta={list.meta} basePath="/admin/buildings" params={{ search: sp.search, category: sp.category }} />}
    </>
  );
}
