"use client";

import { useActionState } from "react";
import { useT } from "@/i18n/client";

type Action = (state: { error?: string; ok?: boolean } | null, formData: FormData) => Promise<{ error?: string; ok?: boolean } | null>;
type Values = { id?: string; title?: string; location?: string | null; year?: number | null; description?: string | null; makerName?: string | null; architect?: string | null; companyId?: string | null; published?: boolean };

/** Champs d'un projet du Journal. */
export function JournalProjectForm({ action, values = {}, companies, submitLabel, showPublished }: { action: Action; values?: Values; companies: { id: string; name: string }[]; submitLabel: string; showPublished?: boolean }) {
  const tr = useT();
  const [state, formAction, pending] = useActionState(action, null);
  const label = "text-[12px] text-muted";
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <label className="sm:col-span-2">
        <span className={label}>{tr("Title")} *</span>
        <input name="title" required maxLength={160} defaultValue={values.title ?? ""} className="field mt-1" />
      </label>
      <label>
        <span className={label}>{tr("Location")}</span>
        <input name="location" maxLength={160} defaultValue={values.location ?? ""} className="field mt-1" />
      </label>
      <label>
        <span className={label}>{tr("Year")}</span>
        <input name="year" inputMode="numeric" maxLength={4} defaultValue={values.year ?? ""} className="field mt-1" />
      </label>
      <label>
        <span className={label}>{tr("Maker(s) — blurred for free accounts")}</span>
        <input name="makerName" maxLength={160} defaultValue={values.makerName ?? ""} className="field mt-1" />
      </label>
      <label>
        <span className={label}>{tr("Architect — blurred for free accounts")}</span>
        <input name="architect" maxLength={160} defaultValue={values.architect ?? ""} className="field mt-1" />
      </label>
      <label className="sm:col-span-2">
        <span className={label}>{tr("Linked SEFIKH workshop (link to its profile for subscribers)")}</span>
        <select name="companyId" defaultValue={values.companyId ?? ""} className="field mt-1">
          <option value="">{tr("None")}</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="sm:col-span-2">
        <span className={label}>{tr("Description")}</span>
        <textarea name="description" rows={5} maxLength={4000} defaultValue={values.description ?? ""} className="field mt-1 resize-y" />
      </label>
      {showPublished && (
        <label className="flex items-center gap-2 text-[14px] sm:col-span-2">
          <input type="checkbox" name="published" defaultChecked={values.published} className="size-4 accent-ink" />
          {tr("Published in the Journal")}
        </label>
      )}
      <div className="flex items-center gap-4 sm:col-span-2">
        <button disabled={pending} className="inline-flex h-10 items-center bg-ink px-5 font-mono text-[11.5px] uppercase tracking-[0.06em] text-paper hover:bg-brass disabled:opacity-40">
          {pending ? tr("Saving…") : submitLabel}
        </button>
        {state?.error && <p role="alert" className="text-[13px] text-danger">{tr(state.error)}</p>}
        {state?.ok && <p className="text-[13px] text-success">{tr("Saved")}</p>}
      </div>
    </form>
  );
}
