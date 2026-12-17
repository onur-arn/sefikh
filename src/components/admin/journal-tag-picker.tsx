"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { useT } from "@/i18n/client";

export type TaggableCompany = { id: string; name: string; detail: string };

/** Même limite que côté serveur (actions du Journal). */
const MAX_JOURNAL_TAGS = 10;
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Professionnels SEFIKH tagués dans un projet du Journal : envoyés avec le formulaire (champs « tag »). */
export function JournalTagPicker({ companies, initial = [] }: { companies: TaggableCompany[]; initial?: string[] }) {
  const tr = useT();
  const [picked, setPicked] = useState<string[]>(initial);
  const [query, setQuery] = useState("");
  const byId = new Map(companies.map((c) => [c.id, c]));
  const q = fold(query.trim());
  const results = q ? companies.filter((c) => !picked.includes(c.id) && fold(`${c.name} ${c.detail}`).includes(q)).slice(0, 8) : [];

  return (
    <div>
      {picked.map((id) => (
        <input key={id} type="hidden" name="tag" value={id} />
      ))}
      {picked.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {picked.map((id) => (
            <li key={id} className="inline-flex items-center gap-1.5 border border-ink/30 bg-paper py-1 pl-3 pr-1.5 text-[13px]">
              @{byId.get(id)?.name ?? "—"}
              <button type="button" onClick={() => setPicked((p) => p.filter((x) => x !== id))} aria-label={tr("Remove")} className="p-0.5 text-muted hover:text-danger">
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {picked.length < MAX_JOURNAL_TAGS && (
        <div className="relative mt-2">
          <label className="flex items-center gap-2 border border-line bg-paper px-3 py-2 focus-within:border-ink">
            <Search className="size-4 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} placeholder={tr("Search a professional by name or city")} aria-label={tr("Search a professional by name or city")} className="w-full bg-transparent text-[13.5px] focus:outline-none" />
          </label>
          {q && (
            <ul className="absolute inset-x-0 top-full z-20 max-h-72 overflow-y-auto border border-t-0 border-line bg-paper shadow-lg">
              {results.length === 0 ? (
                <li className="px-3 py-2.5 text-[13px] text-muted">{tr("No professional found.")}</li>
              ) : (
                results.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setPicked((p) => [...p, c.id]);
                        setQuery("");
                      }}
                      className="flex w-full items-baseline justify-between gap-3 px-3 py-2.5 text-left text-[13.5px] hover:bg-sand"
                    >
                      <span className="font-medium">{c.name}</span>
                      <span className="text-[12px] text-muted">{c.detail}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
