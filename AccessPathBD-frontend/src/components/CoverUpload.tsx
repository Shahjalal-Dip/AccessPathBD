"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type DragEvent } from "react";
import { CloudUpload, ImageOff } from "lucide-react";
import { Alert, Button, cx } from "@/components/ui";
import { apiFetch, errorText } from "@/lib/client";
import { fmtBytes } from "@/lib/format";

const MAX_MB = 5;
const OK = ["image/jpeg", "image/png", "image/webp"];

/** Admin control to set, replace or remove a building's cover photo. */
export function CoverUpload({ buildingId, buildingName, currentSrc }: { buildingId: string; buildingName: string; currentSrc: string | null }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState<"" | "upload" | "remove">("");
  const [drag, setDrag] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pick(list: FileList | File[]) {
    const f = Array.from(list)[0];
    setDone(""); setError("");
    if (!f) return;
    if (!OK.includes(f.type)) return setError("Please choose a JPG, PNG or WebP image.");
    if (f.size > MAX_MB * 1024 * 1024) return setError(`That file is ${fmtBytes(f.size)}. The limit is ${MAX_MB} MB.`);
    setFile(f);
  }
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files); };

  async function upload() {
    if (!file) return;
    setBusy("upload"); setError(""); setDone("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      await apiFetch(`/buildings/${buildingId}/cover`, { method: "POST", body: fd });
      setFile(null);
      setDone("Cover photo saved. It now appears on the building page and in lists.");
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    setBusy("remove"); setError(""); setDone("");
    try {
      await apiFetch(`/buildings/${buildingId}/cover`, { method: "DELETE" });
      setConfirmRemove(false);
      setDone("Cover photo removed. The default campus image will be shown instead.");
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy("");
    }
  }

  const shown = preview ?? currentSrc;
  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      {done && <Alert tone="success">{done}</Alert>}

      <div className="grid gap-4 sm:grid-cols-[260px_1fr]">
        <div className="relative h-40 overflow-hidden rounded-xl border border-line bg-mint">
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt={preview ? "Preview of the new cover photo" : `Current cover photo of ${buildingName}`} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center p-4 text-center text-xs text-muted"><span><ImageOff className="mx-auto mb-1 h-6 w-6" aria-hidden />No cover photo yet.<br />Visitors see the default campus image.</span></div>
          )}
          {preview && <span className="absolute left-2 top-2 rounded bg-navy px-2 py-0.5 text-[11px] font-semibold text-white">Preview, not saved</span>}
        </div>

        <div>
          <label
            htmlFor="cover-file"
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            className={cx("flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed p-6 text-center focus-within:ring-2 focus-within:ring-brand", drag ? "border-brand bg-mint" : "border-line hover:bg-slate-50")}
          >
            <CloudUpload className="h-6 w-6 text-muted" aria-hidden />
            <span className="mt-2 text-sm">Drag a photo here or <span className="font-semibold text-brand">click to choose</span></span>
            <span className="mt-1 text-xs text-muted">JPG, PNG or WebP · up to {MAX_MB} MB · wide photos (3:2 or 16:9) look best</span>
            <input id="cover-file" type="file" accept={OK.join(",")} className="sr-only" onChange={(e) => { if (e.target.files) pick(e.target.files); e.target.value = ""; }} />
          </label>
          {file && <p className="mt-2 text-xs text-muted">{file.name} · {fmtBytes(file.size)}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button onClick={upload} disabled={!file} loading={busy === "upload"}>{currentSrc ? "Replace cover photo" : "Upload cover photo"}</Button>
            {file && <Button variant="outline" onClick={() => setFile(null)}>Discard</Button>}
            {currentSrc && !confirmRemove && <Button variant="danger" onClick={() => setConfirmRemove(true)}>Remove photo</Button>}
            {confirmRemove && (
              <span className="flex items-center gap-2 text-sm">Remove it?
                <Button size="sm" variant="dangerSolid" loading={busy === "remove"} onClick={remove}>Yes, remove</Button>
                <Button size="sm" variant="outline" onClick={() => setConfirmRemove(false)}>Keep</Button>
              </span>
            )}
          </div>
          <p className="mt-3 text-xs text-muted">Use a photo you took or have permission to publish. Avoid identifiable people. Cover photos are public.</p>
        </div>
      </div>
    </div>
  );
}
