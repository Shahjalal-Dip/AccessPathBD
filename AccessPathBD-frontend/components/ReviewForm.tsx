"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { Alert, Button, cx, Field, inputCls, textareaCls } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";
import { FEATURE_LABEL, FEATURE_ORDER } from "@/lib/labels";
import type { FeatureType, Review } from "@/lib/types";

const WORDS = ["", "Very difficult", "Difficult", "Okay", "Good", "Very good"];
const MIN = 80;

export function ReviewForm({ buildingId, buildingName, review }: { buildingId: string; buildingName: string; review?: Review }) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [visit, setVisit] = useState(review?.visitDate ?? today);
  const [features, setFeatures] = useState<FeatureType[]>(review?.featuresUsed ?? []);
  const [title, setTitle] = useState(review?.title ?? "");
  const [body, setBody] = useState(review?.body ?? "");
  const [own, setOwn] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const toggle = (f: FeatureType) => setFeatures((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const v: Record<string, string> = {};
    if (!rating) v.rating = "Choose a rating from 1 to 5.";
    if (!visit) v.visit = "Enter the date of your visit.";
    else if (visit > today) v.visit = "The visit date cannot be in the future.";
    if (body.trim().length < MIN) v.body = `Please write at least ${MIN} characters (${body.trim().length} so far).`;
    if (!own) v.own = "Please confirm this reflects your own visit.";
    setErrs(v); setError("");
    if (Object.keys(v).length) return;

    setBusy(true);
    const payload = { rating, title: title.trim() || undefined, body: body.trim(), visitDate: visit, featuresUsed: features };
    try {
      await apiFetch(review ? `/reviews/${review.id}` : `/buildings/${buildingId}/reviews`, { method: review ? "PATCH" : "POST", ...jsonBody(payload) });
      router.push("/my-reviews?submitted=1");
      router.refresh();
    } catch (err) {
      setError(errorText(err)); setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <h2 className="text-lg font-bold">Your experience</h2>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Overall experience *</legend>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="rounded p-1">
              <Star className={cx("h-7 w-7", n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
            </button>
          ))}
          {rating > 0 && <span className="ml-2 text-sm text-muted">{rating} of 5 · {WORDS[rating]}</span>}
        </div>
        <p className="mt-1 text-xs text-muted">1 = very difficult · 5 = very good. This is your experience, not an access score.</p>
        {errs.rating && <p className="mt-1 text-xs font-medium text-red-600">{errs.rating}</p>}
      </fieldset>

      <Field label="Visit date" htmlFor="visit" required error={errs.visit} hint="Use the date you visited, not the date you write the review.">
        <input id="visit" type="date" max={today} value={visit} onChange={(e) => setVisit(e.target.value)} className={cx(inputCls, "sm:max-w-xs")} />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold">Features you used or observed</legend>
        <p className="mb-2 text-xs text-muted">Optional. Select all that relate to this visit.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {FEATURE_ORDER.filter((f) => f !== "OTHER").map((f) => (
            <label key={f} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={features.includes(f)} onChange={() => toggle(f)} className="h-4 w-4 accent-[#008a73]" /> {FEATURE_LABEL[f]}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Review title (optional)" htmlFor="title">
        <input id="title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Helpful side entrance, but check before visiting" className={inputCls} />
      </Field>

      <Field label="Your review" htmlFor="body" required error={errs.body} hint={`At least ${MIN} characters · ${body.trim().length}/2000 · no personal contact details`}>
        <textarea id="body" rows={6} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Describe your visit: the route you used, what helped, and what could be clearer." className={textareaCls} />
      </Field>

      <Alert title="Reviewed before publication">A review does not change the verified accessibility features. Use &ldquo;Report a problem&rdquo; for dated facts.</Alert>

      <div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#008a73]" />
          This reflects my own visit and follows the review guidelines. *
        </label>
        {errs.own && <p className="mt-1 text-xs font-medium text-red-600">{errs.own}</p>}
        <p className="mt-1 text-xs text-muted">Your first name and last initial and your visit date will be public with the review for {buildingName}.</p>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" loading={busy}>{review ? "Resubmit review" : "Submit review"}</Button>
      </div>
    </form>
  );
}
