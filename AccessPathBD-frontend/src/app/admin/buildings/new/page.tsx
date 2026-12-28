import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Alert, Card } from "@/components/ui";
import { BuildingForm } from "@/components/BuildingForm";
import { requireUser } from "@/lib/server/api";

export const metadata: Metadata = { title: "Create building" };

export default async function NewBuildingPage() {
  await requireUser(["ADMIN"], "/admin/buildings/new");
  return (
    <>
      <Link href="/admin/buildings" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> Building management</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">Create Building</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Add a building record. You can add a cover photo right after saving. Accessibility features start as Unknown until reports are approved.</p>
      <Alert className="mb-5" title="New records are not automatically verified">Accessibility features are never typed in here. Contributors report them and moderators approve them, so every fact has a date and evidence.</Alert>
      <Card className="p-6"><BuildingForm /></Card>
    </>
  );
}
