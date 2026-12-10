"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FileText, Loader2, Upload } from "lucide-react";
import { useT } from "@/i18n/client";

/** Dépôt (ou remplacement) du justificatif d'immatriculation : PDF ou photo. */
export function LegalDocForm({ current }: { current: { name: string; url: string; date: string } | null }) {
  const tr = useT();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setPending(true);
    const body = new FormData();
    body.set("file", file);
    const res = await fetch("/api/legal-doc", { method: "POST", body }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setPending(false);
    if (!res?.ok) return setError(data?.error ?? "Upload failed. Please try again.");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      {current && (
        <a href={current.url} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline">
          <FileText className="size-4 text-brass" /> {current.name} <span className="folio">· {current.date}</span>
        </a>
      )}
      <input ref={input} type="file" accept="application/pdf,image/*" className="sr-only" onChange={(e) => void upload(e.target.files?.[0])} />
      <button type="button" onClick={() => input.current?.click()} disabled={pending} className="inline-flex h-10 items-center gap-2 border border-line px-4 text-sm hover:border-ink/50 disabled:opacity-50">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
        {current ? tr("Replace the document") : tr("Upload the document")}
      </button>
      {error && <p role="alert" className="w-full text-sm text-danger">{tr(error)}</p>}
    </div>
  );
}
