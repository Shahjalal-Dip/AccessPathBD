import type {
  BuildingCategory, FeatureStatus, FeatureType, ModerationStatus, VerificationStatus,
} from "./types";

export const FEATURE_LABEL: Record<FeatureType, string> = {
  STEP_FREE_ENTRANCE: "Step-free Entrance",
  RAMP: "Ramp",
  LIFT: "Elevator / Lift",
  ACCESSIBLE_TOILET: "Accessible Toilet",
  ACCESSIBLE_PARKING: "Reserved Parking",
  WIDE_DOORS: "Wide Doors",
  UNOBSTRUCTED_ROUTE: "Clear Route",
  TACTILE_PAVING: "Tactile Paving / Signage",
  OTHER: "Other Facilities",
};

export const FEATURE_SHORT: Record<FeatureType, string> = {
  STEP_FREE_ENTRANCE: "Step-free", RAMP: "Ramp", LIFT: "Elevator", ACCESSIBLE_TOILET: "Accessible Toilet",
  ACCESSIBLE_PARKING: "Parking", WIDE_DOORS: "Wide Doors", UNOBSTRUCTED_ROUTE: "Clear Route",
  TACTILE_PAVING: "Tactile", OTHER: "Other",
};

export const FEATURE_ORDER: FeatureType[] = [
  "STEP_FREE_ENTRANCE", "RAMP", "LIFT", "ACCESSIBLE_TOILET", "ACCESSIBLE_PARKING",
  "WIDE_DOORS", "UNOBSTRUCTED_ROUTE", "TACTILE_PAVING", "OTHER",
];

export const CATEGORY_LABEL: Record<BuildingCategory, string> = {
  ACADEMIC: "Academic", LIBRARY: "Library", ADMINISTRATION: "Administrative", HEALTH: "Health",
  FOOD: "Food & Dining", RELIGIOUS: "Religious", SPORTS: "Recreational", RESIDENTIAL: "Residential",
  TRANSPORT: "Transport", OTHER: "Other",
};

export const FEATURE_STATUS_LABEL: Record<FeatureStatus, string> = {
  AVAILABLE: "Available", PARTIAL: "Partly available", UNAVAILABLE: "Unavailable", UNKNOWN: "Unknown",
};

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  VERIFIED: "Current", STALE: "Outdated", DISPUTED: "Disputed", UNVERIFIED: "Unknown",
};

export const MODERATION_LABEL: Record<ModerationStatus, string> = {
  PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected",
  NEEDS_CLARIFICATION: "Needs information", WITHDRAWN: "Withdrawn", SUPERSEDED: "Superseded",
};

export const reportCode = (id: string) => `AP-R-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
