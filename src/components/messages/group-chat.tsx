"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CheckCheck, Clock, Hammer, Send } from "lucide-react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { QuoteLine, StageButtons, StageLine, useStageLabel, type QuoteSummary } from "@/components/messages/progress";

type Member = { companyId: string; name: string; slug: string; stage: string | null; stageAt: string | null; validatedAt: string | null; quotes: QuoteSummary };
type Msg = { id: string; body: string; createdAt: string; mine: boolean; author: string; fromMaker: boolean; companyId: string | null; stage: string | null; cardState: "validated" | "pending" | "superseded" | null };
type State = { role: "client" | "pro" | "admin"; me: { id: string; companyId: string | null }; canWrite: boolean; members: Member[]; messages: Msg[] };

export function GroupChat({ groupId }: { groupId: string }) {
  const tr = useT();
  const stageLabel = useStageLabel();
  const [state, setState] = useState<State | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLOListElement>(null);
  const lastCount = useRef(0);

  const load = useCallback(async () => {
    const res = await fetch(`/api/groups/${groupId}`, { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }, [groupId]);

  // Pas de flux temps réel pour les groupes : interrogation toutes les 4 s quand l'onglet est visible.
  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(() => !document.hidden && load(), 4000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load]);

  // Défile le fil (et lui seul, pas la page) jusqu'au dernier message quand il en arrive un.
  useEffect(() => {
    const n = state?.messages.length ?? 0;
    const el = scroller.current;
    if (el && n !== lastCount.current) el.scrollTop = el.scrollHeight;
    lastCount.current = n;
  }, [state?.messages.length]);

  async function post(payload: Record<string, string>) {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/groups/${groupId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (!res.ok) {
      setError((await res.json().catch(() => null))?.error ?? "Something went wrong.");
      return false;
    }
    await load();
    return true;
  }

  if (!state) return <p className="py-16 text-center text-sm text-muted">{tr("Loading…")}</p>;
  const mine = state.members.find((m) => m.companyId === state.me.companyId);
  const canValidate = state.role === "client" && state.canWrite;
  const time = (d: string) => new Date(d).toLocaleString(tr.locale === "zh" ? "zh-CN" : tr.locale, { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="flex min-h-[60vh] flex-col border border-line bg-paper" aria-label={tr("Messages")}>
        <ol ref={scroller} className="scrollbar-thin max-h-[65vh] flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {state.messages.length === 0 && <li className="py-12 text-center text-[13.5px] text-muted">{tr("No message yet. Say hello to the makers of the project.")}</li>}
          {state.messages.map((m) =>
            m.stage ? (
              <li key={m.id} className={cn("mx-auto max-w-md border p-4 text-center", m.cardState === "superseded" ? "border-line bg-paper opacity-70" : "border-brass/30 bg-brass-light")}>
                <p className="folio">{m.author} · {time(m.createdAt)}</p>
                <p className="mt-1.5 flex items-center justify-center gap-2 text-[14.5px] font-medium"><Hammer className="size-4 text-brass" /> {stageLabel(m.stage)}</p>
                {m.body && <p className="mt-1.5 text-[13.5px] text-ink-soft">{m.body}</p>}
                {m.cardState === "validated" ? (
                  <p className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-success"><CheckCheck className="size-3.5" /> {tr("Validated by the architect")}</p>
                ) : m.cardState === "pending" && canValidate ? (
                  <button onClick={() => post({ action: "validate", companyId: m.companyId! })} disabled={busy} className="mt-3 inline-flex h-9 items-center gap-1.5 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.06em] text-paper hover:bg-brass disabled:opacity-40">
                    <Check className="size-3.5" /> {tr("Validate")}
                  </button>
                ) : m.cardState === "pending" ? (
                  <p className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] text-muted"><Clock className="size-3.5" /> {tr("Awaiting the architect's validation")}</p>
                ) : null}
              </li>
            ) : (
              <li key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[80%] px-3.5 py-2.5 text-[14px] leading-relaxed", m.mine ? "bg-ink text-paper" : "bg-sand text-ink")}>
                  {!m.mine && <p className={cn("mb-0.5 text-[11.5px] font-semibold", m.fromMaker ? "text-brass" : "text-ink-soft")}>{m.author}</p>}
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  <p className={cn("mt-1 text-right text-[10.5px]", m.mine ? "text-paper/60" : "text-muted")}>{time(m.createdAt)}</p>
                </div>
              </li>
            ),
          )}
        </ol>
        {state.canWrite ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!text.trim()) return;
              if (await post({ action: "message", body: text })) setText("");
            }}
            className="flex items-end gap-2 border-t border-line p-3"
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              rows={1}
              placeholder={tr("Write to the group…")}
              aria-label={tr("Write to the group…")}
              className="field max-h-40 min-h-10 flex-1 resize-none py-2 text-[14px]"
            />
            <button disabled={busy || !text.trim()} aria-label={tr("Send")} className="inline-flex size-10 items-center justify-center bg-ink text-paper hover:bg-brass disabled:opacity-30">
              <Send className="size-4" />
            </button>
          </form>
        ) : (
          <p className="border-t border-line p-4 text-center text-[13px] text-muted">{state.role === "admin" ? tr("The SEFIKH team follows this group in read-only mode.") : tr("Upgrade to Pro to contact makers.")}</p>
        )}
        {error && <p role="alert" className="px-4 pb-3 text-[13px] text-danger">{tr(error)}</p>}
      </section>

      <aside className="space-y-6">
        {state.role === "pro" && mine && (
          <div className="border border-line bg-paper p-5">
            <h2 className="text-sm font-semibold">{tr("My progress")}</h2>
            <p className="mt-1 text-[12.5px] text-muted">{tr("Tell the architect where you are: each stage is validated by them. The text you are typing is added as a comment.")}</p>
            <div className="mt-3">
              <StageButtons current={mine.stage} busy={busy} onPick={async (s) => { if (await post({ action: "stage", stage: s, body: text })) setText(""); }} />
            </div>
          </div>
        )}
        <div className="border border-line bg-paper p-5">
          <h2 className="text-sm font-semibold">{tr("Project progress")}</h2>
          <ul className="mt-3 divide-y divide-line">
            {state.members.map((m) => (
              <li key={m.companyId} className="space-y-1 py-3">
                <p className="text-[13.5px] font-medium">{m.name}</p>
                <StageLine stage={m.stage} validatedAt={m.validatedAt} />
                <QuoteLine quotes={m.quotes} />
                {canValidate && m.stage && !m.validatedAt && (
                  <button onClick={() => post({ action: "validate", companyId: m.companyId })} disabled={busy} className="mt-1 inline-flex h-8 items-center gap-1.5 bg-ink px-3 font-mono text-[10.5px] uppercase tracking-[0.06em] text-paper hover:bg-brass disabled:opacity-40">
                    <Check className="size-3.5" /> {tr("Validate")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
