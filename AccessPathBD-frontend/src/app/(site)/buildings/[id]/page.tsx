import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageSquare, Camera, CheckCircle2, Circle, CircleAlert, CircleX, ExternalLink, MapPin, CalendarCheck, Flag, History as HistoryIcon } from "lucide-react";
import { Alert, Badge, btn, Card, Container, cx, EmptyState, Pagination } from "@/components/ui";
import { BuildingThumb, FeatureStatusBadge, ModerationBadge, VerificationBadge, summarizeVerification } from "@/components/domain";
import { ApiError, getCurrentUser, serverFetch } from "@/lib/server/api";
import { SaveButton } from "@/components/SaveButton";
import { RatingLine, Stars } from "@/components/Stars";
import { safe } from "@/lib/server/safe";
import { coverSrc, evidenceSrc, fmtDate } from "@/lib/format";
import { CATEGORY_LABEL, FEATURE_LABEL, FEATURE_ORDER, VERIFICATION_LABEL } from "@/lib/labels";
import type { Building, Evidence, FeatureStatus, FeatureView, HistoryItem, Paginated, ReviewList } from "@/lib/types";

type Params = { id: string };
type SP = { tab?: string; sort?: string; rpage?: string };

async function load(id: string) {
  try {
    return await serverFetch<Building>(`/buildings/${id}`);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const b = await safe(() => serverFetch<Building>(`/buildings/${id}`));
  return { title: b?.name ?? "Building" };
}

const STATUS_ICON: Record<FeatureStatus, React.ReactNode> = {
  AVAILABLE: <CheckCircle2 className="h-5 w-5 text-brand" aria-label="Available" />,
  PARTIAL: <CircleAlert className="h-5 w-5 text-amber-500" aria-label="Partly available" />,
  UNAVAILABLE: <CircleX className="h-5 w-5 text-red-500" aria-label="Unavailable" />,
  UNKNOWN: <Circle className="h-5 w-5 text-slate-300" aria-label="Unknown" />,
};

/** Show every standard feature, even those nobody has reported yet. */
function withPlaceholders(b: Building): (FeatureView | { featureType: FeatureView["featureType"]; missing: true })[] {
  return FEATURE_ORDER.filter((t) => t !== "OTHER" || b.features.some((f) => f.featureType === "OTHER")).map(
    (t) => b.features.find((f) => f.featureType === t) ?? { featureType: t, missing: true as const },
  );
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "Accessibility Features" },
  { id: "photos", label: "Photos" },
  { id: "reviews", label: "Reviews" },
  { id: "history", label: "History" },
];

export default async function BuildingPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<SP> }) {
  const { id } = await params;
  const { tab = "overview", sort = "recent", rpage = "1" } = await searchParams;
  const building = await load(id);
  const history = (await safe(() => serverFetch<Paginated<HistoryItem>>(`/buildings/${id}/history?limit=100`)))?.data ?? [];

  const user = await getCurrentUser();
  const savedIds = user ? ((await safe(() => serverFetch<string[]>("/saved/ids"))) ?? []) : [];
  const reviews = tab === "reviews" ? await safe(() => serverFetch<ReviewList>(`/buildings/${id}/reviews?sort=${sort}&page=${rpage}&limit=5`)) : null;

  const photos = history.flatMap((h) => h.evidence.map((e) => ({ ...e, item: h })));
  const summary = summarizeVerification(building.features);
  // Gallery: the admin's cover photo first, then photos from approved reports
  const cover = coverSrc(building.coverImageUrl);
  const gallery = [
    ...(cover ? [{ src: cover, alt: `${building.name} cover photo` }] : []),
    ...photos.map((p) => ({ src: evidenceSrc(p.url), alt: `${building.name}: ${FEATURE_LABEL[p.item.featureType]}` })),
  ];
  const lastVerified = building.features.map((f) => f.lastVerifiedAt).filter(Boolean).sort().pop() ?? null;
  const rows = withPlaceholders(building);
  const reportHref = (feature?: string) => `/report?building=${building.id}${feature ? `&feature=${feature}` : ""}`;

  return (
    <Container className="py-6">
      <Link href="/buildings" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to list
      </Link>

      {/* gallery */}
      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        {gallery[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gallery[0].src} alt={gallery[0].alt} className="h-56 w-full rounded-xl object-cover sm:h-80" />
        ) : (
          <BuildingThumb category={building.category} className="h-56 w-full rounded-xl sm:h-80" />
        )}
        <div className="hidden gap-3 sm:grid sm:grid-rows-2">
          {[1, 2].map((i) =>
            gallery[i] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={gallery[i].src} alt="" className="h-full w-full rounded-xl object-cover" />
            ) : (
              <div key={i} className="grid place-items-center rounded-xl bg-mint text-xs text-muted">{i === 1 ? `${gallery.length} photo${gallery.length === 1 ? "" : "s"}` : ""}</div>
            ),
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{building.name}</h1>
        <VerificationBadge status={summary} />
        <div className="ml-auto"><SaveButton buildingId={id} initiallySaved={savedIds.includes(id)} loggedIn={!!user} /></div>
      </div>
      <div className="mt-1"><RatingLine rating={building.rating} /></div>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
        <Badge tone="blue">{CATEGORY_LABEL[building.category]}</Badge>
        <span className="flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden /> {building.address}</span>
      </div>

      <nav aria-label="Building sections" className="mt-6 flex gap-6 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/buildings/${id}?tab=${t.id}`}
            scroll={false}
            aria-current={tab === t.id ? "page" : undefined}
            className={cx("-mb-px whitespace-nowrap border-b-2 py-3 text-sm font-semibold", tab === t.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-navy")}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-lg font-bold">About</h2>
              <p className="mt-3 text-sm leading-relaxed text-navy/80">{building.description || "No description has been added yet."}</p>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 text-brand" aria-hidden /><div><dt className="font-semibold">Address</dt><dd className="text-muted">{building.address}</dd></div></div>
                <div className="flex gap-3"><CalendarCheck className="mt-0.5 h-5 w-5 text-brand" aria-hidden /><div><dt className="font-semibold">Last verified</dt><dd className="text-muted">{fmtDate(lastVerified)}</dd></div></div>
                {building.latitude != null && building.longitude != null && (
                  <a className="inline-flex items-center gap-1 font-semibold text-brand hover:underline" href={`https://www.openstreetmap.org/?mlat=${building.latitude}&mlon=${building.longitude}#map=18/${building.latitude}/${building.longitude}`} target="_blank" rel="noopener noreferrer">
                    View on map <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                )}
              </dl>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-bold">Accessibility Features</h2>
              <ul className="mt-4 space-y-3">
                {rows.map((r) => (
                  <li key={r.featureType} className="flex items-center gap-3 text-sm">
                    {STATUS_ICON["missing" in r ? "UNKNOWN" : r.status]}
                    <span className="flex-1">{FEATURE_LABEL[r.featureType]}</span>
                    {!("missing" in r) && r.verificationStatus !== "VERIFIED" && <VerificationBadge status={r.verificationStatus} />}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
                <Link href={reportHref()} className={btn("primary")}><Flag className="h-4 w-4" aria-hidden /> Report a problem</Link>
                <Link href={`/buildings/${id}?tab=features`} className={btn("outline")}>See details</Link>
              </div>
            </Card>
          </div>
        )}

        {tab === "features" && (
          <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
            <div>
              <Alert title="How to read this page" className="mb-4">
                Each feature shows what was last reported, when, and whether a moderator has confirmed it. This is community
                information, not an official certification. Confirm with the venue before you travel.
              </Alert>
              <h2 className="text-lg font-bold">Accessibility Features</h2>
              <ul className="mt-3 space-y-3">
                {rows.map((r) => {
                  const missing = "missing" in r;
                  return (
                    <li key={r.featureType}>
                      <Card className="p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-bold">{FEATURE_LABEL[r.featureType]}</h3>
                          <FeatureStatusBadge status={missing ? "UNKNOWN" : r.status} />
                        </div>
                        {missing ? (
                          <p className="mt-1 text-sm text-muted">Nobody has reported this yet.</p>
                        ) : (
                          <>
                            {r.details && <p className="mt-1 text-sm text-muted">{r.details}</p>}
                            {r.verificationStatus === "STALE" && <p className="mt-1 text-sm text-amber-700">Last confirmed {r.daysSinceObserved} days ago. This may have changed.</p>}
                            {r.verificationStatus === "DISPUTED" && <p className="mt-1 text-sm text-red-700">Recent reports disagree. A moderator will review them.</p>}
                          </>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                          {!missing && <VerificationBadge status={r.verificationStatus} />}
                          {!missing && r.lastObservedAt && <span className="text-muted">Checked {fmtDate(r.lastObservedAt)}</span>}
                          <Link href={reportHref(r.featureType)} className="font-semibold text-brand hover:underline">
                            {missing ? "Be the first to report →" : "Report an update →"}
                          </Link>
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </div>
            <aside className="space-y-4">
              <Card className="p-5">
                <h2 className="font-bold">Read the status</h2>
                <dl className="mt-3 space-y-2 text-xs text-muted">
                  {(["VERIFIED", "STALE", "DISPUTED", "UNVERIFIED"] as const).map((s) => (
                    <div key={s} className="flex gap-2"><dt className="shrink-0"><VerificationBadge status={s} /></dt><dd>{LEGEND[s]}</dd></div>
                  ))}
                </dl>
              </Card>
              <Card className="bg-mint p-5">
                <h2 className="font-bold">Noticed a change?</h2>
                <p className="mt-1 text-xs text-muted">Send a dated observation. It appears here after a moderator reviews it.</p>
                <Link href={reportHref()} className={btn("primary", "md", "mt-3 w-full")}>Report a problem</Link>
              </Card>
            </aside>
          </div>
        )}

        {tab === "photos" && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Photos &amp; evidence</h2>
                <p className="text-sm text-muted">{photos.length} photo{photos.length === 1 ? "" : "s"} from approved reports. Dated views help explain a feature; they do not certify access.</p>
              </div>
              <Link href={reportHref()} className={btn("primary")}><Camera className="h-4 w-4" aria-hidden /> Add photos via Report</Link>
            </div>
            {photos.length === 0 ? (
              <EmptyState title="No photos yet" action={<Link href={reportHref()} className={btn("primary")}>Report with a photo</Link>}>
                Photos appear here once a moderator approves a report that includes them.
              </EmptyState>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((p: Evidence & { item: HistoryItem }) => (
                  <li key={p.id}>
                    <Card className="overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={evidenceSrc(p.url)} alt={`${FEATURE_LABEL[p.item.featureType]} at ${building.name}`} loading="lazy" className="h-44 w-full object-cover" />
                      <div className="p-4">
                        <Badge tone="blue">{FEATURE_LABEL[p.item.featureType]}</Badge>
                        <p className="mt-2 line-clamp-2 text-sm">{p.item.description}</p>
                        <p className="mt-2 text-xs text-muted">Taken {fmtDate(p.item.observedAt)}</p>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "reviews" && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Visitor reviews</h2>
                <p className="text-sm text-muted">Personal experiences to help you ask the right questions.</p>
              </div>
              <Link href={`/buildings/${id}/review/new`} className={btn("primary")}><MessageSquare className="h-4 w-4" aria-hidden /> Add a review</Link>
            </div>
            <Alert title="Opinions are not verified facts" className="mb-5">
              Ratings reflect individual visits and needs. Moderation checks content, not the accuracy of any experience. Use the Accessibility Features tab for dated, evidence-based records.
            </Alert>
            {!reviews ? (
              <Alert tone="warning" title="Reviews could not be loaded" />
            ) : (
              <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
                <div className="space-y-4">
                  <Card className="p-5">
                    <h3 className="font-bold">Community rating</h3>
                    {reviews.summary.count === 0 ? (
                      <p className="mt-2 text-sm text-muted">No reviews yet. Be the first to share your visit.</p>
                    ) : (
                      <>
                        <p className="mt-2 text-4xl font-bold">{reviews.summary.average?.toFixed(1)}<span className="text-base font-normal text-muted"> / 5</span></p>
                        <Stars value={reviews.summary.average ?? 0} size={18} />
                        <p className="mt-1 text-xs text-muted">{reviews.summary.count} review{reviews.summary.count === 1 ? "" : "s"}</p>
                        <ul className="mt-3 space-y-1.5">
                          {[5, 4, 3, 2, 1].map((n) => (
                            <li key={n} className="flex items-center gap-2 text-xs">
                              <span className="w-6">{n} ★</span>
                              <span className="h-2 flex-1 rounded-full bg-slate-100"><span className="block h-2 rounded-full bg-leaf" style={{ width: `${(reviews.summary.breakdown[n] / reviews.summary.count) * 100}%` }} /></span>
                              <span className="w-5 text-right text-muted">{reviews.summary.breakdown[n]}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </Card>
                  <Card className="bg-mint p-5">
                    <h3 className="font-bold">Share what you experienced</h3>
                    <p className="mt-1 text-xs text-muted">Include your visit date, the features you used and any barriers.</p>
                    <Link href={`/buildings/${id}/review/new`} className={btn("outline", "md", "mt-3 w-full")}>Add a review</Link>
                    <Link href={`/report?building=${id}`} className="mt-2 block text-center text-xs font-semibold text-brand hover:underline">Report a feature change instead</Link>
                  </Card>
                </div>
                <div>
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-muted">Showing {reviews.data.length} of {reviews.meta.total} reviews</span>
                    <span className="flex gap-1">
                      {[["recent", "Most recent"], ["high", "Highest"], ["low", "Lowest"]].map(([v, l]) => (
                        <Link key={v} href={`/buildings/${id}?tab=reviews&sort=${v}`} scroll={false} aria-current={sort === v ? "true" : undefined} className={cx("rounded-lg border px-3 py-1 text-xs font-semibold", sort === v ? "border-brand bg-mint text-brand-dark" : "border-line bg-white hover:bg-mint")}>{l}</Link>
                      ))}
                    </span>
                  </div>
                  {reviews.data.length === 0 ? (
                    <EmptyState title="No published reviews yet">Reviews appear here after a moderator checks them.</EmptyState>
                  ) : (
                    <ul className="space-y-3">
                      {reviews.data.map((r) => (
                        <li key={r.id}>
                          <Card className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-bold">{String(r.author).split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                                <div><p className="text-sm font-bold">{String(r.author)}</p><p className="text-xs text-muted">Visited {fmtDate(r.visitDate)}</p></div>
                              </div>
                              <Stars value={r.rating} />
                            </div>
                            {r.title && <h4 className="mt-3 font-bold">{r.title}</h4>}
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-navy/85">{r.body}</p>
                            {r.featuresUsed.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{r.featuresUsed.map((f) => <Badge key={f} tone="blue">{FEATURE_LABEL[f]}</Badge>)}</div>}
                          </Card>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Pagination meta={{ ...reviews.meta }} basePath={`/buildings/${id}`} params={{ tab: "reviews", sort }} pageParam="rpage" />
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "history" && (
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold"><HistoryIcon className="h-5 w-5 text-brand" aria-hidden /> Verification history</h2>
            <p className="mb-4 text-sm text-muted">Every approved observation is kept. Nothing is overwritten, so you can see how a feature changed.</p>
            {history.length === 0 ? (
              <EmptyState title="No approved reports yet">When a moderator approves a report it will appear here with its date.</EmptyState>
            ) : (
              <ol className="space-y-3">
                {history.map((h) => (
                  <li key={h.reportId}>
                    <Card className="p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{FEATURE_LABEL[h.featureType]}</span>
                        <FeatureStatusBadge status={h.observationStatus} />
                        {h.moderationStatus === "SUPERSEDED" && <ModerationBadge status="SUPERSEDED" />}
                        <span className="ml-auto text-xs text-muted">Observed {fmtDate(h.observedAt)}</span>
                      </div>
                      <p className="mt-2 text-sm text-navy/80">{h.description}</p>
                      {h.moderationStatus === "SUPERSEDED" && <p className="mt-1 text-xs text-muted">A moderator later confirmed a different result, so this observation is kept for history only.</p>}
                    </Card>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}

const LEGEND = {
  VERIFIED: "Approved by a moderator and observed recently.",
  STALE: "Approved, but the last observation is old. It needs rechecking.",
  DISPUTED: "Recent approved reports disagree. Treat with care.",
  UNVERIFIED: "No approved report yet. Unknown does not mean unavailable.",
} as const;
void VERIFICATION_LABEL;
