import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Alert, Badge, btn, Card, PageHeader, Pagination } from "@/components/ui";
import { UserControls } from "@/components/UserControls";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDate } from "@/lib/format";
import type { Paginated, User } from "@/lib/types";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ search?: string; role?: string; page?: string }> }) {
  const me = await requireUser(["ADMIN"], "/admin/users");
  const sp = await searchParams;
  const q = new URLSearchParams({ limit: "15", page: sp.page ?? "1" });
  if (sp.search) q.set("search", sp.search);
  if (sp.role) q.set("role", sp.role);
  const res = await safe(() => serverFetch<Paginated<User>>(`/admin/users?${q}`));

  return (
    <>
      <PageHeader title="Users" subtitle="Promote moderators and deactivate accounts. Changes apply immediately." />
      <Alert className="mb-4" title="Role changes take effect on the next request">Staff accounts are only created here. Public sign-up always creates a contributor. You cannot change your own role.</Alert>
      <form role="search" className="mb-4 flex flex-wrap gap-2">
        <label htmlFor="s" className="sr-only">Search users</label>
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input id="s" name="search" defaultValue={sp.search} placeholder="Name or email" className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
        </div>
        <label htmlFor="r" className="sr-only">Role</label>
        <select id="r" name="role" defaultValue={sp.role ?? ""} className="h-10 rounded-lg border border-line bg-white px-3 text-sm"><option value="">All roles</option><option value="CONTRIBUTOR">Contributors</option><option value="MODERATOR">Moderators</option><option value="ADMIN">Admins</option></select>
        <button className={btn("navy")}>Filter</button>
      </form>
      {!res ? <Alert tone="warning" title="Can't reach the server" /> : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs text-muted"><tr>{["User", "Joined", "Status", "Manage"].map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {res.data.map((u) => (
                <tr key={u.id}>
                  <td className="p-3"><span className="block font-semibold">{u.fullName}{u.id === me.id && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}</span><span className="text-xs text-muted">{u.email}</span></td>
                  <td className="p-3 text-muted">{fmtDate(u.createdAt)}</td>
                  <td className="p-3"><Badge tone={u.isActive ? "green" : "gray"}>{u.isActive ? "Active" : "Deactivated"}</Badge></td>
                  <td className="p-3"><UserControls user={u} isSelf={u.id === me.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {res && <Pagination meta={res.meta} basePath="/admin/users" params={{ search: sp.search, role: sp.role }} />}
    </>
  );
}
