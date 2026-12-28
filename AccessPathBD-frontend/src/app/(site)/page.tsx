import Link from "next/link";
import { Accessibility, Bath, ParkingSquare, Layers, Search, ArrowRight } from "lucide-react";
import { Alert, Container } from "@/components/ui";
import { BuildingCard } from "@/components/domain";
import { serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { getLang } from "@/lib/server/lang";
import { tr } from "@/lib/i18n";
import type { Building, Paginated } from "@/lib/types";

const CATEGORIES = [
  { href: "/buildings?features=STEP_FREE_ENTRANCE", icon: Accessibility, key: "wheel" },
  { href: "/buildings?features=ACCESSIBLE_TOILET", icon: Bath, key: "toilet" },
  { href: "/buildings?features=ACCESSIBLE_PARKING", icon: ParkingSquare, key: "parking" },
  { href: "/buildings?features=TACTILE_PAVING", icon: Layers, key: "other" },
];

export default async function HomePage() {
  const lang = await getLang();
  const t = (k: string) => tr(lang, k);
  const popular = await safe(() => serverFetch<Paginated<Building>>("/buildings?limit=3&sortBy=updatedAt&order=DESC"));

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cover.jpg" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[50%_35%]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#0a1f33]/95 via-[#0a1f33]/75 to-[#0a1f33]/35" />
        <Container className="relative py-16 sm:py-24">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            {t("home.t1")}
            <br />
            <span className="text-leaf-light">{t("home.t2")}</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">
            {t("home.sub")}
          </p>

          <form action="/buildings" role="search" className="mt-8 flex max-w-2xl gap-2 rounded-xl bg-white p-2 shadow-pop">
            <label htmlFor="home-search" className="sr-only">Search buildings</label>
            <div className="flex flex-1 items-center gap-2 px-2">
              <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
              <input
                id="home-search"
                name="search"
                placeholder={t("home.search")}
                className="h-10 w-full bg-transparent text-sm text-navy outline-none placeholder:text-slate-400"
              />
            </div>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-leaf px-5 text-sm font-semibold text-white hover:bg-[#2f8c44]">
              <Search className="h-4 w-4" aria-hidden /> {t("btn.search")}
            </button>
          </form>
        </Container>
      </section>

      <Container className="-mt-6 relative">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CATEGORIES.map(({ href, icon: Icon, key }) => (
            <li key={key}>
              <Link href={href} className="flex h-full flex-col items-center rounded-xl border border-line bg-white p-5 text-center shadow-card transition hover:shadow-pop">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white"><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="mt-3 text-sm font-bold">{t(`cat.${key}`)}</span>
                <span className="mt-1 text-xs text-muted">{t(`cat.${key}.t`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{t("home.popular")}</h2>
          <Link href="/buildings" className="flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            {t("home.viewAll")} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        {!popular ? (
          <Alert tone="warning" title="Can't reach the server">Buildings could not be loaded. Please try again in a moment.</Alert>
        ) : popular.data.length === 0 ? (
          <Alert title="No buildings yet">An administrator has not added any buildings.</Alert>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popular.data.map((b) => <BuildingCard key={b.id} building={b} layout="tile" />)}
          </div>
        )}
      </Container>
    </>
  );
}
