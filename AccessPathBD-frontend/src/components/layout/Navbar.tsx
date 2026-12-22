"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Accessibility, LogOut, Menu, Search, X, LayoutDashboard, ShieldCheck } from "lucide-react";
import { btn, cx } from "@/components/ui";
import type { User } from "@/lib/types";
import { tr, type Lang } from "@/lib/i18n";

const LINKS = [
  { href: "/", key: "nav.home" },
  { href: "/buildings", key: "nav.buildings" },
  { href: "/report", key: "nav.report" },
  { href: "/about", key: "nav.about" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cx("flex items-center gap-2 text-lg font-bold", className)}>
      <Accessibility className="h-6 w-6 text-brand" aria-hidden />
      AccessPath BD
    </Link>
  );
}

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

export function Navbar({ user, lang = "en" }: { user: User | null; lang?: Lang }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const staff = user && (user.role === "ADMIN" || user.role === "MODERATOR");

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  async function logout() {
    await fetch("/bff/auth/logout", { method: "POST" });
    setMenu(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className={cx(
                "border-b-2 py-5 text-sm font-semibold transition-colors",
                active(l.href) ? "border-brand text-brand" : "border-transparent hover:text-brand",
              )}
            >
              {tr(lang, l.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/buildings" aria-label="Search buildings" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-mint">
            <Search className="h-4 w-4" />
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenu((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menu}
                aria-label="Account menu"
                className="grid h-9 w-9 place-items-center rounded-full bg-navy text-xs font-bold text-white"
              >
                {initials(user.fullName)}
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-60 rounded-xl border border-line bg-white p-2 shadow-pop">
                  <div className="border-b border-line px-3 pb-2 pt-1">
                    <p className="truncate text-sm font-semibold">{user.fullName}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <Link role="menuitem" onClick={() => setMenu(false)} href="/dashboard" className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-mint">
                    <LayoutDashboard className="h-4 w-4" aria-hidden /> My dashboard
                  </Link>
                  {staff && (
                    <Link role="menuitem" onClick={() => setMenu(false)} href="/admin/reports" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-mint">
                      <ShieldCheck className="h-4 w-4" aria-hidden /> Moderation
                    </Link>
                  )}
                  <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-mint">
                    <LogOut className="h-4 w-4" aria-hidden /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className={btn("navy", "md", "hidden sm:inline-flex")}>{tr(lang, "nav.login")}</Link>
          )}

          <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-mint md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="border-t border-line bg-white px-4 py-3 md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={cx("block rounded-lg px-3 py-2.5 text-sm font-semibold", active(l.href) && "bg-mint text-brand")}>
              {tr(lang, l.key)}
            </Link>
          ))}
          {!user && <Link href="/login" onClick={() => setOpen(false)} className={btn("navy", "md", "mt-2 w-full")}>{tr(lang, "nav.login")}</Link>}
        </nav>
      )}
    </header>
  );
}
