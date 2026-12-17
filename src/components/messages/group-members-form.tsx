"use client";

import { useActionState, useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** rank : 2 = déjà en contact sur ce projet, 1 = déjà contacté, 0 = jamais contacté. */
type Company = { id: string; name: string; detail: string; rank: number };
type Action = (state: { error?: string } | null, formData: FormData) => Promise<{ error?: string } | null>;

const MAX = 5;
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Choix du nom et des artisans (5 au plus, parmi tous les ateliers en ligne) d'un groupe de projet. */
export function GroupMembersForm({ action, companies, hidden, defaultName, selected = [], submitLabel }: { action: Action; companies: Company[]; hidden: Record<string, string>; defaultName: string; selected?: string[]; submitLabel: string }) {
  const tr = useT();
  const [state, formAction, pending] = useActionState(action, null);
  const [picked, setPicked] = useState<string[]>(selected);
  const [query, setQuery] = useState("");
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX ? p : [...p, id]));
  const q = fold(query.trim());
  // Les artisans choisis restent toujours visibles (et envoyés), même hors du filtre.
  const shown = companies.filter((c) => picked.includes(c.id) || !q || fold(`${c.name} ${c.detail}`).includes(q));

  return (
    <form action={formAction} className="space-y-4">
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label className="block">
        <span className="text-[12px] text-muted">{tr("Group name")}</span>
        <input name="name" defaultValue={defaultName} maxLength={120} className="field mt-1 py-2 text-[14px]" />
      </label>
      <fieldset>
        <legend className="text-[12px] text-muted">{tr("Makers in the group ({count}/{max})", { count: picked.length, max: MAX })}</legend>
        <label className="mt-2 flex items-center gap-2 border border-line bg-paper px-3 py-2 focus-within:border-ink">
          <Search className="size-4 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("Search a maker by name or city")} aria-label={tr("Search a maker by name or city")} className="w-full bg-transparent text-[13.5px] focus:outline-none" />
        </label>
        <ul className="scrollbar-thin mt-2 max-h-72 divide-y divide-line overflow-y-auto border border-line">
          {shown.length === 0 && <li className="px-3 py-4 text-[13px] text-muted">{tr("No maker found.")}</li>}
          {shown.map((c) => {
            const on = picked.includes(c.id);
            const full = !on && picked.length >= MAX;
            return (
              <li key={c.id}>
                <label className={cn("flex cursor-pointer items-center gap-3 px-3 py-2.5 text-[13.5px]", full && "cursor-not-allowed opacity-40", on && "bg-brass-light")}>
                  <input type="checkbox" name="companyId" value={c.id} checked={on} disabled={full} onChange={() => toggle(c.id)} className="size-4 accent-ink" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{c.name}</span>
                    {c.detail && <span className="block truncate text-[11.5px] text-muted">{c.detail}</span>}
                  </span>
                  {c.rank > 0 && <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.05em] text-brass">{c.rank === 2 ? tr("On this project") : tr("Already contacted")}</span>}
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {state?.error && <p role="alert" className="text-[13px] text-danger">{tr(state.error)}</p>}
      <button disabled={pending || picked.length === 0} className="inline-flex h-10 items-center bg-ink px-5 font-mono text-[11.5px] uppercase tracking-[0.06em] text-paper hover:bg-brass disabled:opacity-40">
        {pending ? tr("Saving…") : submitLabel}
      </button>
    </form>
  );
}
