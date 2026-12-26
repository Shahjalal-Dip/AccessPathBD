import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert, Card, Container } from "@/components/ui";
import { BuildingThumb } from "@/components/domain";
import { ReviewForm } from "@/components/ReviewForm";
import { ApiError, requireUser, serverFetch } from "@/lib/server/api";
import { CATEGORY_LABEL } from "@/lib/labels";
import { coverSrc } from "@/lib/format";
import type { Building } from "@/lib/types";

export const metadata: Metadata = { title: "Add a review" };

export default async function NewReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(undefined, `/buildings/${id}/review/new`);
  let b: Building;
  try {
    b = await serverFetch<Building>(`/buildings/${id}`);
  } catch (e) {
    if (e instanceof ApiError && [400, 404].includes(e.status)) notFound();
    throw e;
  }
  return (
    <Container className="py-8">
      <Link href={`/buildings/${id}?tab=reviews`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-brand"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to {b.name} reviews</Link>
      <h1 className="text-3xl font-bold">Add a review</h1>
      <p className="mb-6 mt-1 text-muted">Share your visit to {b.name}.</p>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-6"><ReviewForm buildingId={id} buildingName={b.name} /></Card>
        <aside className="space-y-4">
          <Card className="overflow-hidden">
            <BuildingThumb category={b.category} cover={coverSrc(b.coverImageUrl)} className="h-32 w-full" />
            <div className="p-4"><h2 className="font-bold">{b.name}</h2><p className="text-xs text-muted">{CATEGORY_LABEL[b.category]} · {b.address}</p></div>
          </Card>
          <Card className="bg-mint p-5">
            <h2 className="font-bold">A helpful review includes</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy/80"><li>The entrance or route you used</li><li>Facilities available on your visit</li><li>Specific barriers or useful support</li><li>What others should confirm first</li></ul>
          </Card>
          <Alert title="Keep it respectful">No harassment, advertising, private information or unsupported safety claims. Reviews may be edited or declined. <Link className="font-semibold underline" href={`/report?building=${id}`}>Report a feature change instead</Link>.</Alert>
        </aside>
      </div>
    </Container>
  );
}
