"use client";

import { useActionState, useState } from "react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

type Company = { id: string; name: string; onProject: boolean };
type Action = (state: { error?: string } | null, formData: FormData) => Promise<{ error?: string } | null>;

const MAX = 5;

/** Choix du nom et des artisans (5 au plus) d'un groupe de projet : création ou modification. */
export function GroupMembersForm({ action, companies, hidden, defaultName, selected = [], submitLabel }: { action: Action; companies: Company[]; hidden: Record<string, string>; defaultName: string; selected?: string[]; submitLabel: string }) {
  const tr = useT();
  const [state, formAction, pending] = useActionState(action, null);
  const [picked, setPicked] = useState<string[]>(selected);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX ? p : [...p, id]));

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
        {companies.length === 0 ? (
          <p className="mt-2 text-[13px] text-muted">{tr("Contact makers first: you can add up to 5 of the makers you are talking with.")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line border border-line">
            {companies.map((c) => {
              const on = picked.includes(c.id);
              const full = !on && picked.length >= MAX;
              return (
                <li key={c.id}>
                  <label className={cn("flex cursor-pointer items-center gap-3 px-3 py-2.5 text-[13.5px]", full && "cursor-not-allowed opacity-40")}>
                    <input type="checkbox" name="companyId" value={c.id} checked={on} disabled={full} onChange={() => toggle(c.id)} className="size-4 accent-ink" />
                    <span className="flex-1">{c.name}</span>
                    {c.onProject && <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-brass">{tr("On this project")}</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
      {state?.error && <p role="alert" className="text-[13px] text-danger">{tr(state.error)}</p>}
      <button disabled={pending || picked.length === 0} className="inline-flex h-10 items-center bg-ink px-5 font-mono text-[11.5px] uppercase tracking-[0.06em] text-paper hover:bg-brass disabled:opacity-40">
        {pending ? tr("Saving…") : submitLabel}
      </button>
    </form>
  );
}
