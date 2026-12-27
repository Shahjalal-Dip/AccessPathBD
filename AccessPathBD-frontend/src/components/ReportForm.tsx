"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { CloudUpload, X } from "lucide-react";
import { Alert, Button, Field, inputCls, textareaCls, cx } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";
import { FEATURE_LABEL, FEATURE_ORDER } from "@/lib/labels";
import { evidenceSrc, fmtBytes } from "@/lib/format";
import type { Evidence, FeatureStatus, FeatureType, Report } from "@/lib/types";

const MAX_FILES = 5;
const MAX_MB = 5;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

const OPTIONS: { value: Exclude<FeatureStatus, "UNKNOWN">; title: string; text: string }[] = [
  { value: "AVAILABLE", title: "Available", text: "It is there and usable" },
  { value: "PARTIAL", title: "Partly available", text: "There, but with limits" },
  { value: "UNAVAILABLE", title: "Unavailable", text: "Missing, blocked or broken" },
];

interface Props {
  buildings: { id: string; name: string }[];
  /** Pre-selected values when arriving from a building page. */
  initial?: { buildingId?: string; featureType?: FeatureType };
  /** Edit mode: the existing report. */
  report?: Report;
}

export function ReportForm({ buildings, initial, report }: Props) {
  const router = useRouter();
  const editing = !!report;
  const today = new Date().toISOString().slice(0, 10);

  const [buildingId, setBuildingId] = useState(report?.buildingId ?? initial?.buildingId ?? "");
  const [featureType, setFeatureType] = useState<FeatureType | "">(report?.featureType ?? initial?.featureType ?? "");
  const [status, setStatus] = useState<FeatureStatus | "">(report?.observationStatus ?? "");
  const [observedAt, setObservedAt] = useState(report ? report.observedAt.slice(0, 10) : today);
  const [description, setDescription] = useState(report?.description ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const existing: Evidence[] = report?.evidence ?? [];
  const room = MAX_FILES - existing.length;

  function addFiles(list: FileList | File[]) {
    const next = [...files];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      if (!OK_TYPES.includes(f.type)) problems.push(`${f.name}: only JPG, PNG or WebP images.`);
      else if (f.size > MAX_MB * 1024 * 1024) problems.push(`${f.name}: larger than ${MAX_MB} MB.`);
      else if (next.length >= room) problems.push(`You can attach up to ${MAX_FILES} photos per report.`);
      else next.push(f);
    }
    setFiles(next);
    setErrors((e) => ({ ...e, files: problems[0] ?? "" }));
  }
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!buildingId) errs.building = "Choose a building.";
    if (!featureType) errs.feature = "Choose what you observed.";
    if (!status) errs.status = "Choose what you saw.";
    if (!observedAt) errs.date = "Enter the date you saw it.";
    else if (observedAt > today) errs.date = "The date cannot be in the future.";
    if (description.trim().length < 10) errs.description = "Please write at least 10 characters.";
    setErrors(errs); setFormError("");
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      let id = report?.id;
      if (editing) {
        await apiFetch(`/reports/${id}`, { method: "PATCH", ...jsonBody({ observationStatus: status, observedAt, description: description.trim() }) });
      } else {
        const created = await apiFetch<Report>("/reports", { method: "POST", ...jsonBody({ buildingId, featureType, observationStatus: status, observedAt, description: description.trim() }) });
        id = created.id;
      }
      if (files.length) {
        const fd = new FormData();
        files.forEach((f) => fd.append("files", f));
        try {
          await apiFetch(`/reports/${id}/evidence`, { method: "POST", body: fd });
        } catch (err) {
          // The report itself was saved; tell the user the photos need another try.
          router.push(`/my-reports/${id}/edit?uploadFailed=${encodeURIComponent(errorText(err))}`);
          router.refresh();
          return;
        }
      }
      router.push(editing ? `/my-reports/${id}` : `/report/submitted/${id}`);
      router.refresh();
    } catch (err) {
      setFormError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {formError && <Alert tone="error" title="We could not save your report">{formError}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Select building" htmlFor="building" required error={errors.building}>
          <select id="building" value={buildingId} onChange={(e) => setBuildingId(e.target.value)} disabled={editing} className={inputCls}>
            <option value="">Choose a building…</option>
            {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Feature" htmlFor="feature" required error={errors.feature} hint="Which facility are you reporting on?">
          <select id="feature" value={featureType} onChange={(e) => setFeatureType(e.target.value as FeatureType)} disabled={editing} className={inputCls}>
            <option value="">Choose a feature…</option>
            {FEATURE_ORDER.map((f) => <option key={f} value={f}>{FEATURE_LABEL[f]}</option>)}
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">What did you observe? *</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {OPTIONS.map((o) => (
            <label key={o.value} className={cx("cursor-pointer rounded-xl border p-3 text-sm transition-colors", status === o.value ? "border-brand bg-mint ring-1 ring-brand" : "border-line bg-white hover:bg-slate-50")}>
              <input type="radio" name="status" value={o.value} checked={status === o.value} onChange={() => setStatus(o.value)} className="sr-only" />
              <span className="block font-semibold">{o.title}</span>
              <span className="text-xs text-muted">{o.text}</span>
            </label>
          ))}
        </div>
        {errors.status && <p className="mt-1 text-xs font-medium text-red-600">{errors.status}</p>}
      </fieldset>

      <Field label="Date you observed it" htmlFor="date" required error={errors.date} hint="Use the day you actually saw it, not today's date if you visited earlier.">
        <input id="date" type="date" max={today} value={observedAt} onChange={(e) => setObservedAt(e.target.value)} className={cx(inputCls, "sm:max-w-xs")} />
      </Field>

      <Field label="Description" htmlFor="description" required error={errors.description} hint={`${description.trim().length}/2000. Say where the feature is and anything a visitor should know. Avoid names and personal details.`}>
        <textarea id="description" rows={5} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Please describe the issue or additional information..." className={textareaCls} />
      </Field>

      <div>
        <p className="mb-1.5 text-sm font-semibold">Upload photos (optional)</p>

        {existing.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-3">
            {existing.map((ev) => (
              <li key={ev.id} className="w-28 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={evidenceSrc(ev.url)} alt={ev.originalName} className="h-20 w-28 rounded-lg object-cover" />
                <span className="mt-1 block truncate text-muted">{ev.originalName}</span>
              </li>
            ))}
          </ul>
        )}

        <label
          htmlFor="photos"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cx("flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed p-8 text-center transition-colors focus-within:ring-2 focus-within:ring-brand", dragging ? "border-brand bg-mint" : "border-line hover:bg-slate-50", room <= 0 && "pointer-events-none opacity-50")}
        >
          <CloudUpload className="h-7 w-7 text-muted" aria-hidden />
          <span className="mt-2 text-sm">Drag and drop images here or <span className="font-semibold text-brand">click to upload</span></span>
          <span className="mt-1 text-xs text-muted">JPG, PNG or WebP · max {MAX_MB} MB each · up to {MAX_FILES} photos</span>
          <input ref={input} id="photos" type="file" accept={OK_TYPES.join(",")} multiple className="sr-only" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        </label>
        {errors.files && <p className="mt-1 text-xs font-medium text-red-600">{errors.files}</p>}

        {files.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="relative w-28 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={URL.createObjectURL(f)} alt={`Preview of ${f.name}`} className="h-20 w-28 rounded-lg object-cover" />
                <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-navy text-white"><X className="h-3 w-3" /></button>
                <span className="mt-1 block truncate">{f.name}</span>
                <span className="text-muted">{fmtBytes(f.size)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-muted">Please do not photograph identifiable people or private areas. Photos are checked by a moderator before they are shown publicly.</p>
      </div>

      <Alert title={editing ? "Your update will be reviewed again" : "Submitting is not the same as verifying"}>
        {editing
          ? "Your correction goes back to the moderator. The original report and every decision stay in the report history."
          : "A moderator reviews your report first. Building information changes only after approval."}
      </Alert>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" loading={busy} className="min-w-44">{editing ? "Submit update" : "Submit Report"}</Button>
        <Button type="button" variant="outline" size="lg" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
