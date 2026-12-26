export type Role = "CONTRIBUTOR" | "MODERATOR" | "ADMIN";

export type FeatureType =
  | "STEP_FREE_ENTRANCE" | "RAMP" | "LIFT" | "ACCESSIBLE_TOILET" | "ACCESSIBLE_PARKING"
  | "WIDE_DOORS" | "UNOBSTRUCTED_ROUTE" | "TACTILE_PAVING" | "OTHER";
export type FeatureStatus = "AVAILABLE" | "PARTIAL" | "UNAVAILABLE" | "UNKNOWN";
export type VerificationStatus = "UNVERIFIED" | "VERIFIED" | "STALE" | "DISPUTED";
export type ModerationStatus =
  | "PENDING" | "APPROVED" | "REJECTED" | "NEEDS_CLARIFICATION" | "WITHDRAWN" | "SUPERSEDED";
export type BuildingCategory =
  | "ACADEMIC" | "LIBRARY" | "ADMINISTRATION" | "HEALTH" | "FOOD"
  | "RELIGIOUS" | "SPORTS" | "RESIDENTIAL" | "TRANSPORT" | "OTHER";

export interface User {
  id: string; fullName: string; email: string; role: Role; isActive: boolean; createdAt: string;
  emailVerifiedAt: string | null; affiliation: string | null; institution: string | null; phone: string | null;
  preferredLanguage: string; textSize: string; highContrast: boolean; reduceMotion: boolean;
}

export interface FeatureView {
  id: string; buildingId: string; featureType: FeatureType; status: FeatureStatus;
  verificationStatus: VerificationStatus; lastObservedAt: string | null; lastVerifiedAt: string | null;
  daysSinceObserved: number | null; needsRecheck: boolean; details: string | null;
}

export interface Building {
  coverImageUrl: string | null;
  id: string; name: string; description: string | null; address: string; category: BuildingCategory;
  latitude: number | null; longitude: number | null; createdAt: string; updatedAt: string;
  features: FeatureView[];
  rating: { average: number | null; count: number };
  savedAt?: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface Evidence {
  id: string; url: string; mimeType: string; originalName: string; sizeBytes: number; uploadedAt: string;
}

export interface Decision {
  decision: string; reason: string | null; reviewedAt: string;
}

export interface Report {
  id: string; buildingId: string; featureId: string; featureType?: FeatureType;
  building?: { id: string; name: string };
  observationStatus: FeatureStatus; description: string; observedAt: string;
  moderationStatus: ModerationStatus; submittedAt: string; decidedAt: string | null;
  evidence: Evidence[];
  latestDecision?: Decision | null;
  verificationHistory?: (Decision & { id: string; reviewedBy?: { id: string; fullName: string } })[];
  // admin queue extras
  currentFeatureStatus?: FeatureStatus;
  submittedBy?: { id: string; fullName: string };
}

export interface HistoryItem {
  reportId: string; featureType: FeatureType; observationStatus: FeatureStatus; description: string;
  observedAt: string; moderationStatus: ModerationStatus; verifiedAt: string | null; evidence: Evidence[];
}

export interface Analytics {
  totals: { buildings: number; features: number };
  usersByRole: Record<string, number>;
  reportsByStatus: Record<string, number>;
  featuresByVerification: Record<string, number>;
  moderation: { pending: number; pendingOver7Days: number; avgHoursToDecision: number | null };
  coverage: { buildingsWithFreshVerifiedData: number; percent: number };
  rules: { freshnessDays: number; conflictWindowDays: number };
}

export interface AuditLog {
  id: string; actorUserId: string | null; action: string; entityType: string; entityId: string | null;
  metadata: Record<string, unknown> | null; createdAt: string;
}

export interface Dispute {
  feature: FeatureView;
  conflictingReports: Report[];
}

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export interface Review {
  id: string; buildingId: string; rating: number; title: string | null; body: string; visitDate: string;
  featuresUsed: FeatureType[]; status: ReviewStatus; moderatorNote: string | null; createdAt: string; decidedAt: string | null;
  building?: { id: string; name: string };
  author?: string | { id: string; fullName: string };
}
export interface ReviewList extends Paginated<Review> {
  summary: { average: number | null; count: number; breakdown: Record<string, number> };
}
