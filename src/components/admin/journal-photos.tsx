"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { useT } from "@/i18n/client";
import { journalPhotoSrc } from "@/lib/journal";

type Photo = { id: string; key: string; thumbKey: string | null; width: number; height: number };

/** Réduit une image dans le navigateur (2400 px max, JPEG) : les envois restent sous la limite de 4,5 Mo de Vercel. */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 3_500_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.88));
  } catch {
    return file; // format non décodable par le navigateur (HEIC…) : le serveur s'en charge
  }
}

/** Photos d'un projet du Journal : ajout (plusieurs à la fois), couverture, suppression. */
export function JournalPhotos({ projectId, photos }: { projectId: string; photos: Photo[] }) {
  const tr = useT();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const base = `/api/admin/journal/${projectId}/photos`;

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files);
    for (const [i, f] of list.entries()) {
      setBusy(tr("Uploading {current}/{total}…", { current: i + 1, total: list.length }));
      const fd = new FormData();
      fd.set("file", await shrink(f), f.name);
      const res = await fetch(base, { method: "POST", body: fd });
      if (!res.ok) setError((await res.json().catch(() => null))?.error ?? "Upload failed.");
    }
    setBusy(null);
    router.refresh();
  }

  async function act(method: "DELETE" | "PATCH", id: string) {
    setBusy("…");
    await fetch(`${base}?photo=${id}`, { method });
    setBusy(null);
    router.refresh();
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <figure key={p.id} className="group relative aspect-[4/5] overflow-hidden border border-line bg-sand">
            <Image src={journalPhotoSrc(p.thumbKey ?? p.key)} alt="" fill sizes="25vw" className="object-cover" />
            {i === 0 && <span className="absolute left-2 top-2 flex items-center gap-1 bg-ink/80 px-2 py-0.5 text-[11px] text-paper"><Star className="size-3" /> {tr("Cover")}</span>}
            <div className="absolute right-2 top-2 flex gap-1">
              {i > 0 && (
                <button type="button" onClick={() => act("PATCH", p.id)} title={tr("Set as cover")} aria-label={tr("Set as cover")} className="flex size-8 items-center justify-center bg-paper/90 hover:bg-paper">
                  <Star className="size-3.5" />
                </button>
              )}
              <button type="button" onClick={() => confirm(tr("Delete this photo?")) && act("DELETE", p.id)} title={tr("Delete")} aria-label={tr("Delete")} className="flex size-8 items-center justify-center bg-paper/90 text-danger hover:bg-paper">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </figure>
        ))}
        <button type="button" onClick={() => input.current?.click()} disabled={!!busy} className="flex aspect-[4/5] flex-col items-center justify-center gap-2 border border-dashed border-ink/30 text-[13px] text-muted hover:border-ink hover:text-ink disabled:opacity-50">
          <ImagePlus className="size-6" strokeWidth={1.4} />
          {busy ?? tr("Add photos")}
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
      {error && <p role="alert" className="mt-3 text-[13px] text-danger">{tr(error)}</p>}
    </div>
  );
}
