"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { cx } from "@/components/ui";
import { CATEGORY_LABEL, FEATURE_LABEL, FEATURE_ORDER } from "@/lib/labels";
import type { BuildingCategory, FeatureType } from "@/lib/types";

function useUrlParams() {
  const router = useRouter();
  const sp = useSearchParams();
  const set = (patch: Record<string, string | null>) => {
    const q = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) v ? q.set(k, v) : q.delete(k);
    q.delete("page"); // filters change the result set, so go back to page 1
    router.push(`/buildings?${q}`);
  };
  return { sp, set };
}

const PILLS = [
  { label: "All", value: "" },
  { label: "Current", value: "VERIFIED" },
  { label: "Outdated", value: "STALE" },
  { label: "Disputed", value: "DISPUTED" },
];

export function BuildingToolbar() {
  const { sp, set } = useUrlParams();
  const [text, setText] = useState(sp.get("search") ?? "");
  const verification = sp.get("verification") ?? "";
  const sort = `${sp.get("sortBy") ?? "name"}:${sp.get("order") ?? "ASC"}`;

  const submit = (e: FormEvent) => { e.preventDefault(); set({ search: text.trim() || null }); };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} role="search" className="flex gap-2 rounded-xl border border-line bg-white p-2 shadow-card">
        <label htmlFor="b-search" className="sr-only">Search buildings</label>
        <div className="flex flex-1 items-center gap-2 px-2">
          <Search className="h-4 w-4 text-muted" aria-hidden />
          <input id="b-search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search buildings, e.g. Library, Hospital..." className="h-9 w-full bg-transparent text-sm outline-none" />
        </div>
        <button aria-label="Search" className="grid h-9 w-11 place-items-center rounded-lg bg-leaf text-white hover:bg-[#2f8c44]"><Search className="h-4 w-4" /></button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Information status" className="flex flex-wrap gap-2">
          {PILLS.map((p) => (
            <button
              key={p.label}
              aria-pressed={verification === p.value}
              onClick={() => set({ verification: p.value || null })}
              className={cx("rounded-lg border px-4 py-1.5 text-sm font-semibold transition-colors", verification === p.value ? "border-leaf bg-leaf text-white" : "border-line bg-white hover:bg-mint")}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="b-sort" className="sr-only">Sort</label>
          <select
            id="b-sort"
            value={sort}
            onChange={(e) => { const [sortBy, order] = e.target.value.split(":"); set({ sortBy, order }); }}
            className="h-9 rounded-lg border border-line bg-white px-3 text-sm"
          >
            <option value="name:ASC">Sort: Name (A–Z)</option>
            <option value="name:DESC">Sort: Name (Z–A)</option>
            <option value="updatedAt:DESC">Sort: Recently updated</option>
            <option value="createdAt:DESC">Sort: Newest added</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export function FilterSidebar() {
  const { sp, set } = useUrlParams();
  const urlFeatures = (sp.get("features") ?? "").split(",").filter(Boolean) as FeatureType[];
  const urlCategory = sp.get("category") ?? "";
  // Local state so ticks respond instantly; the URL (and results) catch up a moment later.
  const [selected, setSelected] = useState<FeatureType[]>(urlFeatures);
  const [category, setCategory] = useState(urlCategory);
  useEffect(() => { setSelected(urlFeatures); setCategory(urlCategory); }, [sp.toString()]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (f: FeatureType) => {
    const next = selected.includes(f) ? selected.filter((x) => x !== f) : [...selected, f];
    setSelected(next);
    set({ features: next.join(",") || null });
  };

  const hasFilters = selected.length > 0 || category || sp.get("verification") || sp.get("search");

  return (
    <aside aria-label="Filters" className="rounded-xl border border-line bg-white p-4 shadow-card">
      <fieldset>
        <legend className="mb-1 text-sm font-bold">Accessibility Features</legend>
        <p className="mb-2 text-xs text-muted">Buildings that have all selected features available.</p>
        {FEATURE_ORDER.filter((f) => f !== "OTHER").map((f) => (
          <label key={f} className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
            <input type="checkbox" checked={selected.includes(f)} onChange={() => toggle(f)} className="h-4 w-4 rounded border-line accent-[#008a73]" />
            {FEATURE_LABEL[f]}
          </label>
        ))}
      </fieldset>

      <fieldset className="mt-4 border-t border-line pt-4">
        <legend className="mb-1 text-sm font-bold">Building Type</legend>
        {(Object.keys(CATEGORY_LABEL) as BuildingCategory[]).map((c) => (
          <label key={c} className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
            <input type="radio" name="category" checked={category === c} onChange={() => { setCategory(c); set({ category: c }); }} className="h-4 w-4 accent-[#008a73]" />
            {CATEGORY_LABEL[c]}
          </label>
        ))}
      </fieldset>

      {hasFilters && (
        <button onClick={() => router_clear(set)} className="mt-4 text-sm font-semibold text-brand hover:underline">Clear all filters</button>
      )}
    </aside>
  );
}
const router_clear = (set: (p: Record<string, string | null>) => void) =>
  set({ features: null, category: null, verification: null, search: null, sortBy: null, order: null });
