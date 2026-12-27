import { Star } from "lucide-react";

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} width={size} height={size} aria-hidden className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
      ))}
    </span>
  );
}

export function RatingLine({ rating }: { rating: { average: number | null; count: number } }) {
  if (!rating.count) return <span className="text-xs text-muted">No reviews yet</span>;
  return (
    <span className="flex items-center gap-1 text-xs">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
      <b>{rating.average?.toFixed(1)}</b>
      <span className="text-muted">({rating.count} review{rating.count === 1 ? "" : "s"})</span>
    </span>
  );
}
