import type { NavItem } from "@/components/layout/Sidebar";
import type { User } from "@/lib/types";

export function navFor(user: User): NavItem[] {
  if (user.role === "CONTRIBUTOR")
    return [
      { href: "/dashboard", label: "Dashboard", icon: "dashboard", exact: true },
      { href: "/my-reports", label: "My Reports", icon: "reports" },
      { href: "/my-reviews", label: "My Reviews", icon: "reviews" },
      { href: "/saved", label: "Saved Buildings", icon: "saved" },
      { href: "/settings", label: "Settings", icon: "settings" },
    ];

  const admin = user.role === "ADMIN";
  const items: NavItem[] = [];
  if (admin) items.push({ href: "/admin", label: "Dashboard", icon: "dashboard", exact: true });
  if (admin) items.push({ href: "/admin/buildings", label: "Buildings", icon: "buildings" });
  items.push({ href: "/admin/reports", label: "Report Queue", icon: "reports" });
  items.push({ href: "/admin/verification", label: "Verification", icon: "verification" });
  items.push({ href: "/admin/reviews", label: "Review Queue", icon: "reviews" });
  if (admin) items.push({ href: "/admin/users", label: "Users", icon: "users" });
  if (admin) items.push({ href: "/admin/audit", label: "Audit log", icon: "audit" });
  items.push({ href: "/my-reports", label: "My Reports", icon: "saved" });
  items.push({ href: "/settings", label: "Settings", icon: "settings" });
  return items;
}
