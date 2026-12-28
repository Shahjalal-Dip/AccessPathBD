"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Button, Field, inputCls, textareaCls } from "@/components/ui";
import { apiFetch, errorText, jsonBody } from "@/lib/client";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { Building, BuildingCategory } from "@/lib/types";

export function BuildingForm({ building }: { building?: Building }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lat = String(f.get("latitude") ?? "").trim();
    const lng = String(f.get("longitude") ?? "").trim();
    const v: Record<string, string> = {};
    if (String(f.get("name")).trim().length < 2) v.name = "Enter the building name.";
    if (String(f.get("address")).trim().length < 3) v.address = "Enter an address or location description.";
    if (lat && (isNaN(+lat) || +lat < -90 || +lat > 90)) v.latitude = "Latitude must be between -90 and 90.";
    if (lng && (isNaN(+lng) || +lng < -180 || +lng > 180)) v.longitude = "Longitude must be between -180 and 180.";
    if ((lat && !lng) || (!lat && lng)) v.latitude = "Enter both latitude and longitude, or neither.";
    setErrs(v); setError("");
    if (Object.keys(v).length) return;

    const body = {
      name: String(f.get("name")).trim(),
      address: String(f.get("address")).trim(),
      category: f.get("category"),
      description: String(f.get("description") ?? "").trim() || undefined,
      latitude: lat ? +lat : undefined,
      longitude: lng ? +lng : undefined,
    };
    setBusy(true);
    try {
      const saved = await apiFetch<{ id: string }>(building ? `/buildings/${building.id}` : "/buildings", { method: building ? "PATCH" : "POST", ...jsonBody(body) });
      router.push(building ? "/admin/buildings" : `/admin/buildings/${saved.id}/edit?created=1`);
      router.refresh();
    } catch (err) {
      setError(errorText(err)); setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Building name" htmlFor="name" required error={errs.name}>
          <input id="name" name="name" defaultValue={building?.name} placeholder="e.g. Central Library" className={inputCls} />
        </Field>
        <Field label="Category" htmlFor="category" required>
          <select id="category" name="category" defaultValue={building?.category ?? "OTHER"} className={inputCls}>
            {(Object.keys(CATEGORY_LABEL) as BuildingCategory[]).map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Address / location description" htmlFor="address" required error={errs.address}>
        <input id="address" name="address" defaultValue={building?.address} placeholder="e.g. East side of the main quad, University Campus, Dhaka" className={inputCls} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Latitude" htmlFor="latitude" error={errs.latitude} hint="Optional. e.g. 23.7289">
          <input id="latitude" name="latitude" inputMode="decimal" defaultValue={building?.latitude ?? ""} className={inputCls} />
        </Field>
        <Field label="Longitude" htmlFor="longitude" error={errs.longitude} hint="Optional. e.g. 90.3984">
          <input id="longitude" name="longitude" inputMode="decimal" defaultValue={building?.longitude ?? ""} className={inputCls} />
        </Field>
      </div>
      <Field label="About the building" htmlFor="description" hint="Describe the building. Do not state its accessibility here: accessibility facts come from reviewed reports.">
        <textarea id="description" name="description" rows={4} maxLength={2000} defaultValue={building?.description ?? ""} className={textareaCls} />
      </Field>
      <div className="flex gap-3">
        <Button type="submit" loading={busy}>{building ? "Update record" : "Create building"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
