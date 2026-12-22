"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, Building2, FileText, LayoutDashboard, LogOut, ScrollText, Settings, ShieldCheck, Star, Users } from "lucide-react";
import { cx } from "@/components/ui";
import { Logo, initials } from "@/components/layout/Navbar";
import type { User } from "@/lib/types";

// Icons are passed by NAME from server layouts (functions cannot cross the server/client boundary)
const ICONS = { dashboard: LayoutDashboard, reports: FileText, buildings: Building2, users: Users, verification: ShieldCheck, audit: ScrollText, reviews: Star, saved: Bookmark, settings: Settings };
export interface NavItem { href: string; label: string; icon: keyof typeof ICONS; exact?: boolean }

const ROLE_LABEL = { CONTRIBUTOR: "Contributor", MODERATOR: "Moderator", ADMIN: "System Administrator" } as const;

export function Sidebar({ user, items }: { user: User; items: NavItem[] }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/bff/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="border-b border-mint-deep bg-mint md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 py-4 md:block md:px-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">{initials(user.fullName)}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.fullName}</p>
            <p className="text-xs text-muted">{ROLE_LABEL[user.role]}</p>
          </div>
        </div>
        <Link href="/" className="text-xs font-semibold text-brand md:mt-3 md:block">← Public site</Link>
      </div>

      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0 md:pt-2">
        {items.map(({ href, label, icon, exact }) => {
          const Icon = ICONS[icon];
          const on = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={on ? "page" : undefined}
              className={cx(
                "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                on ? "bg-mint-deep text-brand-dark" : "text-navy/80 hover:bg-mint-deep/60",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden /> {label}
            </Link>
          );
        })}
      </nav>

      <button onClick={logout} className="hidden items-center gap-3 px-8 py-5 text-sm font-semibold hover:text-brand md:flex">
        <LogOut className="h-4 w-4" aria-hidden /> Logout
      </button>
    </aside>
  );
}
export { Logo };
