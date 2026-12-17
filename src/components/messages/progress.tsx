"use client";

import { CheckCheck, Clock, FileSignature } from "lucide-react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

export const STAGES = ["STARTED", "IN_PROGRESS", "DONE"] as const;
export type QuoteSummary = { signed: number; accepted: number; pending: number };

/** Mêmes textes que stageText() dans src/lib/progress.ts. */
export function useStageLabel() {
  const tr = useT();
  return (stage: string) => (stage === "STARTED" ? tr("OK, I'm working on the project") : stage === "IN_PROGRESS" ? tr("I'm currently making the project") : tr("My part of the project is finished"));
}

/** Étape en cours d'un artisan : validée par l'architecte, ou en attente de validation. */
export function StageLine({ stage, validatedAt, className }: { stage: string | null; validatedAt: string | null; className?: string }) {
  const tr = useT();
  const label = useStageLabel();
  if (!stage) return <p className={cn("text-[12.5px] text-muted", className)}>{tr("Not started yet")}</p>;
  return (
    <p className={cn("flex items-start gap-1 text-[12.5px]", validatedAt ? "text-success" : "text-ink-soft", className)}>
      {validatedAt ? <CheckCheck className="mt-0.5 size-3.5 shrink-0" /> : <Clock className="mt-0.5 size-3.5 shrink-0 text-brass" />}
      <span>
        {label(stage)}
        <span className={validatedAt ? "" : "text-brass"}> · {validatedAt ? tr("validated") : tr("to validate")}</span>
      </span>
    </p>
  );
}

/** Résumé des devis : signés des deux côtés, acceptés en attente de signature, en attente de réponse. */
export function QuoteLine({ quotes, className }: { quotes: QuoteSummary; className?: string }) {
  const tr = useT();
  const parts = [
    quotes.signed && tr("{count} signed quote(s)", { count: quotes.signed }),
    quotes.accepted && tr("{count} accepted, awaiting signature", { count: quotes.accepted }),
    quotes.pending && tr("{count} awaiting response", { count: quotes.pending }),
  ].filter(Boolean);
  return (
    <p className={cn("flex items-start gap-1 text-[12.5px]", quotes.signed ? "text-success" : "text-muted", className)}>
      <FileSignature className="mt-0.5 size-3.5 shrink-0" />
      <span>{parts.length ? parts.join(" · ") : tr("No quote yet")}</span>
    </p>
  );
}

/** Boutons de l'artisan pour annoncer son étape. */
export function StageButtons({ current, busy, onPick }: { current: string | null; busy: boolean; onPick: (stage: string) => void }) {
  const label = useStageLabel();
  return (
    <div className="grid gap-2">
      {STAGES.map((s) => (
        <button key={s} type="button" disabled={busy} onClick={() => onPick(s)} className={cn("border px-3 py-2 text-left text-[13px] transition hover:border-ink disabled:opacity-40", current === s ? "border-brass bg-brass-light" : "border-line bg-paper")}>
          {label(s)}
        </button>
      ))}
    </div>
  );
}
