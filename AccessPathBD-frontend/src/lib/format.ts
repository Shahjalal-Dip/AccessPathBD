const TZ = "Asia/Dhaka"; // fixed so server and browser render identical text

export const fmtDate = (d?: string | Date | null) =>
  d
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(new Date(d))
    : "—";

export const fmtDateTime = (d?: string | Date | null) =>
  d
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ,
      }).format(new Date(d))
    : "—";

export function timeAgo(d: string | Date): string {
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

export const fmtBytes = (n: number) => (n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/** The API returns evidence URLs like /api/v1/reports/..; the browser reaches them through our proxy. */
export const evidenceSrc = (apiUrl: string) => apiUrl.replace(/^\/api\/v1/, "/bff/api");

/** Cover photo URL from the API (/api/v1/buildings/:id/cover?v=...) as the browser reaches it through our proxy. */
export const coverSrc = (apiUrl?: string | null) => (apiUrl ? apiUrl.replace(/^\/api\/v1/, "/bff/api") : null);
