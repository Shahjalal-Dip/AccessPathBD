import { Sidebar } from "@/components/layout/Sidebar";
import { requireUser } from "@/lib/server/api";
import { navFor } from "@/lib/nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["MODERATOR", "ADMIN"], "/admin/reports");
  return (
    <div className="min-h-screen md:flex">
      <Sidebar user={user} items={navFor(user)} />
      <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
