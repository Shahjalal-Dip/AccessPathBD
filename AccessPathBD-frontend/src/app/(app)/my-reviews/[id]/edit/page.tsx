import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert, Card } from "@/components/ui";
import { ReviewForm } from "@/components/ReviewForm";
import { requireUser, serverFetch } from "@/lib/server/api";
import { safe } from "@/lib/server/safe";
import type { Paginated, Review } from "@/lib/types";

export const metadata: Metadata = { title: "Edit review" };

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(undefined, `/my-reviews/${id}/edit`);
  const all = (await safe(() => serverFetch<Paginated<Review>>("/reviews/mine?limit=100")))?.data ?? [];
  const r = all.find((x) => x.id === id);
  if (!r) notFound();
  if (r.status === "APPROVED") redirect("/my-reviews");
  return (
    <>
      <Link href="/my-reviews" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> My Reviews</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">{r.status === "REJECTED" ? "Revise and resubmit" : "Edit pending review"}</h1>
      <p className="mb-5 mt-1 text-sm text-muted">{r.building?.name}</p>
      {r.status === "REJECTED" && r.moderatorNote && <Alert tone="warning" title="Why it was not published" className="mb-4">{r.moderatorNote}</Alert>}
      <Card className="p-6"><ReviewForm buildingId={r.buildingId} buildingName={r.building?.name ?? "this building"} review={r} /></Card>
    </>
  );
}
