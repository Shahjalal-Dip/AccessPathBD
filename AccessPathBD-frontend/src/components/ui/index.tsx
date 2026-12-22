import Link from "next/link";
import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle, ChevronLeft, ChevronRight } from "lucide-react";

export const cx = clsx;


const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap";
const variants = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  navy: "bg-navy text-white hover:bg-[#0b2135]",
  leaf: "bg-leaf text-white hover:bg-[#2f8c44]",
  outline: "border border-line bg-white text-navy hover:bg-mint",
  ghost: "text-brand hover:bg-mint",
  danger: "border border-red-300 bg-white text-red-700 hover:bg-red-50",
  dangerSolid: "bg-red-600 text-white hover:bg-red-700",
} as const;
const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-base" } as const;

export type Variant = keyof typeof variants;

export const btn = (variant: Variant = "primary", size: keyof typeof sizes = "md", extra?: string) =>
  clsx(base, variants[variant], sizes[size], extra);

export function Button({
  variant = "primary", size = "md", className, loading, children, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes; loading?: boolean }) {
  return (
    <button className={btn(variant, size, className)} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={clsx("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)}
    />
  );
}


export const Card = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={clsx("rounded-xl border border-line bg-white shadow-card", className)}>{children}</div>
);

export const Container = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={clsx("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>{children}</div>
);

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ value, label, icon }: { value: ReactNode; label: string; icon?: ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-3xl font-bold">
        {value}
        {icon}
      </div>
      <div className="mt-1 text-xs text-muted sm:text-sm">{label}</div>
    </Card>
  );
}


const tones = {
  green: "bg-brand-light text-brand-dark",
  amber: "bg-amber-100 text-amber-800",
  blue: "bg-sky-tag text-sky-ink",
  red: "bg-red-100 text-red-700",
  gray: "bg-slate-100 text-slate-600",
  purple: "bg-purple-100 text-purple-700",
} as const;
export type Tone = keyof typeof tones;

export const Badge = ({ tone = "gray", children, className }: { tone?: Tone; children: ReactNode; className?: string }) => (
  <span className={clsx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold", tones[tone], className)}>
    {children}
  </span>
);


const alertStyles = {
  info: { box: "bg-mint border-mint-deep text-navy", icon: <Info className="h-4 w-4 text-brand" aria-hidden /> },
  success: { box: "bg-mint border-mint-deep text-navy", icon: <CheckCircle2 className="h-4 w-4 text-brand" aria-hidden /> },
  warning: { box: "bg-amber-50 border-amber-200 text-amber-900", icon: <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden /> },
  error: { box: "bg-red-50 border-red-200 text-red-800", icon: <XCircle className="h-4 w-4 text-red-600" aria-hidden /> },
} as const;

export function Alert({
  tone = "info", title, children, className,
}: { tone?: keyof typeof alertStyles; title?: string; children?: ReactNode; className?: string }) {
  const s = alertStyles[tone];
  return (
    <div role={tone === "error" ? "alert" : "note"} className={clsx("flex gap-3 rounded-xl border p-3 text-sm", s.box, className)}>
      <span className="mt-0.5 shrink-0">{s.icon}</span>
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={clsx(title && "mt-0.5", "text-[13px] leading-relaxed opacity-90")}>{children}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}


export const inputCls =
  "w-full h-11 rounded-lg border border-line bg-white px-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-slate-50";
export const textareaCls =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export function Field({
  label, htmlFor, required, hint, error, children,
}: { label: string; htmlFor: string; required?: boolean; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}


export function Pagination({
  meta, basePath, params, pageParam = "page",
}: { pageParam?: string; meta: { page: number; totalPages: number; total: number; limit: number }; basePath: string; params: Record<string, string | undefined> }) {
  if (meta.totalPages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
    q.set(pageParam, String(p));
    return `${basePath}?${q}`;
  };
  const pages = Array.from({ length: meta.totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === meta.totalPages || Math.abs(p - meta.page) <= 1,
  );
  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-muted">
        Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
      </span>
      <div className="flex items-center gap-1">
        {meta.page > 1 && (
          <Link href={href(meta.page - 1)} className={btn("outline", "sm")}>
            <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
          </Link>
        )}
        {pages.map((p, i) => (
          <span key={p} className="flex items-center">
            {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-muted">…</span>}
            <Link
              href={href(p)}
              aria-current={p === meta.page ? "page" : undefined}
              className={clsx("grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold", p === meta.page ? "bg-brand text-white" : "hover:bg-mint")}
            >
              {p}
            </Link>
          </span>
        ))}
        {meta.page < meta.totalPages && (
          <Link href={href(meta.page + 1)} className={btn("outline", "sm")}>
            Next <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
    </nav>
  );
}
