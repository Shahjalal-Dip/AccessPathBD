import type { Metadata } from "next";
import { Alert, Card, PageHeader, Pagination } from "@/components/ui";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import { fmtDateTime } from "@/lib/format";
import type { AuditLog, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireUser(["ADMIN"], "/admin/audit");
  const { page = "1" } = await searchParams;
  const res = await safe(() => serverFetch<Paginated<AuditLog>>(`/admin/audit-logs?page=${page}&limit=20`));
  return (
    <>
      <PageHeader title="Audit log" subtitle="An append-only record of moderation, user and building changes." />
      {!res ? <Alert tone="warning" title="Can't reach the server" /> : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs text-muted"><tr>{["When", "Action", "Entity", "Actor", "Details"].map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {res.data.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap p-3 text-muted">{fmtDateTime(l.createdAt)}</td>
                  <td className="p-3 font-semibold">{l.action}</td>
                  <td className="p-3 text-muted">{l.entityType}{l.entityId && ` · ${l.entityId.slice(0, 8)}`}</td>
                  <td className="p-3 text-muted">{l.actorUserId ? l.actorUserId.slice(0, 8) : "system"}</td>
                  <td className="max-w-xs truncate p-3 text-xs text-muted">{l.metadata ? JSON.stringify(l.metadata) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {res && <Pagination meta={res.meta} basePath="/admin/audit" params={{}} />}
    </>
  );
}
