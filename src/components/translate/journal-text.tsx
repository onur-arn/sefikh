"use client";

import type { ReactNode } from "react";
import { TranslateButton, useAutoTranslate } from "@/components/translate/auto-translate";

/**
 * Titre, lieu et description d'un projet du Journal, avec un seul bouton de traduction pour l'ensemble.
 * `kicker` s'affiche au-dessus du titre, `children` (noms, encadré abonnés) entre l'en-tête et la description.
 */
export function JournalText({ id, kicker, title, meta, location, description, children }: { id: string; kicker: ReactNode; title: string; meta: string; location: string | null; description: string | null; children?: ReactNode }) {
  const state = useAutoTranslate("journal", id);
  const t = state.translated;
  const where = location && t?.location ? meta.replace(location, t.location) : meta;
  return (
    <>
      <header className="mt-6 max-w-3xl">
        {kicker}
        <h1 className="display mt-3 text-4xl sm:text-5xl">{t?.title ?? title}</h1>
        <p className="folio mt-3">{where}</p>
        <TranslateButton state={state} sourceText={[title, description].filter(Boolean).join("\n")} className="mt-3 text-muted" />
      </header>
      {children}
      {description && (
        <div className="mt-10 max-w-3xl space-y-4 text-[15.5px] leading-relaxed text-ink-soft">
          {(t?.description ?? description).split(/\n{2,}/).map((d, i) => (
            <p key={i}>{d}</p>
          ))}
        </div>
      )}
    </>
  );
}
