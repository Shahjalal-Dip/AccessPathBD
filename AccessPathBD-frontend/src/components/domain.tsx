import Link from "next/link";
import {
  MapPin,
  Hospital,
  School,
  Library,
  Utensils,
  Building2,
  House,
  Bus,
  Dumbbell,
  Landmark,
  Church,
  type LucideIcon,
} from "lucide-react";

import type { ReactNode } from "react";
import { RatingLine } from "@/components/Stars";
import { coverSrc } from "@/lib/format";
import { Badge, cx, type Tone } from "@/components/ui";
import {
  CATEGORY_LABEL, FEATURE_ORDER, FEATURE_SHORT, FEATURE_STATUS_LABEL, MODERATION_LABEL, VERIFICATION_LABEL,
} from "@/lib/labels";
import type {
  Building, BuildingCategory, FeatureStatus, FeatureView, ModerationStatus, VerificationStatus,
} from "@/lib/types";


const VERIFICATION_TONE: Record<VerificationStatus, Tone> = { VERIFIED: "green", STALE: "amber", DISPUTED: "red", UNVERIFIED: "gray" };
export const VerificationBadge = ({ status }: { status: VerificationStatus }) => (
  <Badge tone={VERIFICATION_TONE[status]}>{VERIFICATION_LABEL[status]}</Badge>
);


const FEATURE_TONE: Record<FeatureStatus, Tone> = { AVAILABLE: "green", PARTIAL: "amber", UNAVAILABLE: "red", UNKNOWN: "gray" };
export const FeatureStatusBadge = ({ status }: { status: FeatureStatus }) => (
  <Badge tone={FEATURE_TONE[status]}>{FEATURE_STATUS_LABEL[status]}</Badge>
);


const MOD_TONE: Record<ModerationStatus, Tone> = {
  PENDING: "blue", APPROVED: "green", REJECTED: "red", NEEDS_CLARIFICATION: "amber", WITHDRAWN: "gray", SUPERSEDED: "gray",
};
export const ModerationBadge = ({ status }: { status: ModerationStatus }) => (
  <Badge tone={MOD_TONE[status]}>{MODERATION_LABEL[status]}</Badge>
);


/** Blue tags like "Ramps Elevator Accessible Toilet": only features that are currently usable. */
export function FeatureTags({ features, max = 4 }: { features: FeatureView[]; max?: number }) {
  const usable = FEATURE_ORDER.map((t) => features.find((f) => f.featureType === t)).filter(
    (f): f is FeatureView => !!f && (f.status === "AVAILABLE" || f.status === "PARTIAL"),
  );
  if (!usable.length) return <span className="text-xs text-muted">No accessibility information yet</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {usable.slice(0, max).map((f) => (
        <Badge key={f.id} tone="blue">{FEATURE_SHORT[f.featureType]}</Badge>
      ))}
      {usable.length > max && <Badge tone="gray">+{usable.length - max}</Badge>}
    </div>
  );
}


/** Default cover photo. Replace the file in /public, or pass `src` for a specific building. */
export const CAMPUS_PHOTO = "/cover.jpg";


/**
 * Where to look in the campus photo for each building type. The same photo is cropped
 * and zoomed to a different area per type so cards do not all look identical.
 * Once buildings have their own photos, pass them with the `src` prop.
 */
const FOCUS: Record<BuildingCategory, string> = {
  LIBRARY: "33% 50%", // the spherical glass building
  ACADEMIC: "72% 25%", // the large glass-fronted block
  ADMINISTRATION: "43% 14%", // the dark tower
  HEALTH: "80% 68%", // courts and solar roof
  FOOD: "20% 72%", // gardens and walkways
  RELIGIOUS: "45% 88%", // green-roofed halls
  SPORTS: "78% 94%", // football field
  RESIDENTIAL: "97% 28%", // apartment blocks on the right
  TRANSPORT: "18% 48%", // car park
  OTHER: "50% 52%",
};


// ============================================
// NEW: Category Icons
// ============================================

const CATEGORY_ICONS: Record<BuildingCategory, LucideIcon> = {
  LIBRARY: Library,
  ACADEMIC: School,
  ADMINISTRATION: Building2,
  HEALTH: Hospital,
  FOOD: Utensils,
  RELIGIOUS: Church,
  SPORTS: Dumbbell,
  RESIDENTIAL: House,
  TRANSPORT: Bus,
  OTHER: Landmark,
};


// ============================================
// NEW: Category Colors
// ============================================

const CATEGORY_COLORS: Record<BuildingCategory, string> = {
  LIBRARY: "bg-blue-50 text-blue-600",
  ACADEMIC: "bg-indigo-50 text-indigo-600",
  ADMINISTRATION: "bg-slate-100 text-slate-600",
  HEALTH: "bg-red-50 text-red-600",
  FOOD: "bg-orange-50 text-orange-600",
  RELIGIOUS: "bg-emerald-50 text-emerald-600",
  SPORTS: "bg-purple-50 text-purple-600",
  RESIDENTIAL: "bg-teal-50 text-teal-600",
  TRANSPORT: "bg-amber-50 text-amber-600",
  OTHER: "bg-gray-100 text-gray-600",
};


/**
 * Cover image for a building (decorative: the building name is always shown next to it).
 * Uses the building's own cover photo when an admin has uploaded one; otherwise the shared campus photo.
 */
export function BuildingThumb({
  category, className, cover, alt = "",
}: { category: BuildingCategory; className?: string; cover?: string | null; alt?: string }) {

  // Existing: Uploaded building image
  if (cover)
    return (
      <div className={cx("relative overflow-hidden bg-mint-deep", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      </div>
    );

  // NEW: Category-based icon
  const Icon = CATEGORY_ICONS[category];
  const colorClass = CATEGORY_COLORS[category];

  // NEW: Show category icon when no cover image exists
  if (Icon) {
    return (
      <div
        className={cx(
          "relative flex items-center justify-center overflow-hidden",
          colorClass,
          className
        )}
      >
        <div
          className="absolute h-28 w-28 rounded-full bg-white/50"
          aria-hidden="true"
        />

        <Icon
          className="relative z-10 h-16 w-16 sm:h-20 sm:w-20"
          strokeWidth={1.3}
          aria-hidden="true"
        />
      </div>
    );
  }

  // Existing: Original campus photo fallback
  const focus = FOCUS[category] ?? "50% 50%";
  return (
    <div className={cx("relative overflow-hidden bg-mint-deep", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={CAMPUS_PHOTO}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full scale-[1.8] object-cover"
        style={{ objectPosition: focus, transformOrigin: focus }}
      />
    </div>
  );
}


export function summarizeVerification(features: FeatureView[]): VerificationStatus {
  if (features.some((f) => f.verificationStatus === "DISPUTED")) return "DISPUTED";
  if (features.some((f) => f.verificationStatus === "STALE")) return "STALE";
  if (features.some((f) => f.verificationStatus === "VERIFIED")) return "VERIFIED";
  return "UNVERIFIED";
}


export function BuildingCard({ building, layout = "row" }: { building: Building; layout?: "row" | "tile" }) {
  const summary = summarizeVerification(building.features);
  const lastChecked = building.features.map((f) => f.lastObservedAt).filter(Boolean).sort().pop();
  const meta: ReactNode = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-bold leading-snug">{building.name}</h3>
        <VerificationBadge status={summary} />
      </div>
      <div className="mt-1"><RatingLine rating={building.rating} /></div>
      <div className="mt-2"><FeatureTags features={building.features} /></div>
      <p className="mt-2 flex items-center gap-1 text-xs text-muted">
        <MapPin className="h-3.5 w-3.5" aria-hidden /> {CATEGORY_LABEL[building.category]} · {building.address}
      </p>
      {lastChecked && (
        <p className="mt-1 text-xs text-muted">Last checked {new Date(lastChecked).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })}</p>
      )}
    </>
  );


  if (layout === "tile")
    return (
      <Link href={`/buildings/${building.id}`} className="group overflow-hidden rounded-xl border border-line bg-white shadow-card transition hover:shadow-pop focus-visible:ring-2 focus-visible:ring-brand">
        <BuildingThumb category={building.category} cover={coverSrc(building.coverImageUrl)} className="h-36 w-full" />
        <div className="p-4">{meta}</div>
      </Link>
    );
  return (
    <Link href={`/buildings/${building.id}`} className="group flex gap-4 rounded-xl border border-line bg-white p-3 shadow-card transition hover:shadow-pop focus-visible:ring-2 focus-visible:ring-brand">
      <BuildingThumb category={building.category} cover={coverSrc(building.coverImageUrl)} className="h-28 w-32 shrink-0 rounded-lg sm:w-44" />
      <div className="min-w-0 flex-1 py-1">{meta}</div>
    </Link>
  );
}