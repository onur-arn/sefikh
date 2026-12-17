"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CheckCheck, Clock, Hammer, Send } from "lucide-react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

type Member = { companyId: string; name: string; slug: string; stage: string | null; stageAt: string | null; validatedAt: string | null };
type Msg = { id: string; body: string; createdAt: string; mine: boolean; author: string; fromMaker: boolean; stage: string | null; validatedAt: string | null };
type State = { role: "client" | "pro" | "admin"; me: { id: string; companyId: string | null }; canWrite: boolean; members: Member[]; messages: Msg[] };

const STAGES = ["STARTED", "IN_PROGRESS", "DONE"] as const;

/** Mêmes textes que stageText() dans src/lib/groups.ts. */
function useStageText() {
  const tr = useT();
  return (stage: string) => (stage === "STARTED" ? tr("OK, I'm working on the project") : stage === "IN_PROGRESS" ? tr("I'm currently making the project") : tr("My part of the project is finished"));
}

export function GroupChat({ groupId }: { groupId: string }) {
  const tr = useT();
  const stageText = useStageText();
  const [state, setState] = useState<State | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    const n = state?.messages.length ?? 0;
    if (n !== lastCount.current) bottom.current?.scrollIntoView({ block: "end" });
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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="flex min-h-[60vh] flex-col border border-line bg-paper" aria-label={tr("Messages")}>
        <ol className="scrollbar-thin max-h-[65vh] flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {state.messages.length === 0 && <li className="py-12 text-center text-[13.5px] text-muted">{tr("No message yet. Say hello to the makers of the project.")}</li>}
          {state.messages.map((m) =>
            m.stage ? (
              <li key={m.id} className="mx-auto max-w-md border border-brass/30 bg-brass-light p-4 text-center">
                <p className="folio">{m.author} · {new Date(m.createdAt).toLocaleString(tr.locale === "zh" ? "zh-CN" : tr.locale, { dateStyle: "short", timeStyle: "short" })}</p>
                <p className="mt-1.5 flex items-center justify-center gap-2 text-[14.5px] font-medium"><Hammer className="size-4 text-brass" /> {stageText(m.stage)}</p>
                {m.body && <p className="mt-1.5 text-[13.5px] text-ink-soft">{m.body}</p>}
                {m.validatedAt ? (
                  <p className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-success"><CheckCheck className="size-3.5" /> {tr("Validated by the architect")}</p>
                ) : state.role === "client" && state.canWrite ? (
                  <button onClick={() => post({ action: "validate", messageId: m.id })} disabled={busy} className="mt-3 inline-flex h-9 items-center gap-1.5 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.06em] text-paper hover:bg-brass disabled:opacity-40">
                    <Check className="size-3.5" /> {tr("Validate")}
                  </button>
                ) : (
                  <p className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] text-muted"><Clock className="size-3.5" /> {tr("Awaiting the architect's validation")}</p>
                )}
              </li>
            ) : (
              <li key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[80%] px-3.5 py-2.5 text-[14px] leading-relaxed", m.mine ? "bg-ink text-paper" : "bg-sand text-ink")}>
                  {!m.mine && <p className={cn("mb-0.5 text-[11.5px] font-semibold", m.fromMaker ? "text-brass" : "text-ink-soft")}>{m.author}</p>}
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  <p className={cn("mt-1 text-right text-[10.5px]", m.mine ? "text-paper/60" : "text-muted")}>{new Date(m.createdAt).toLocaleTimeString(tr.locale === "zh" ? "zh-CN" : tr.locale, { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </li>
            ),
          )}
          <div ref={bottom} />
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
            <div className="mt-3 grid gap-2">
              {STAGES.map((s) => (
                <button key={s} disabled={busy} onClick={async () => { if (await post({ action: "stage", stage: s, body: text })) setText(""); }} className={cn("border px-3 py-2 text-left text-[13px] transition hover:border-ink disabled:opacity-40", mine.stage === s ? "border-brass bg-brass-light" : "border-line")}>
                  {stageText(s)}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="border border-line bg-paper p-5">
          <h2 className="text-sm font-semibold">{tr("Project progress")}</h2>
          <ul className="mt-3 divide-y divide-line">
            {state.members.map((m) => (
              <li key={m.companyId} className="py-2.5">
                <p className="text-[13.5px] font-medium">{m.name}</p>
                {m.stage ? (
                  <p className={cn("mt-0.5 flex items-center gap-1 text-[12.5px]", m.validatedAt ? "text-success" : "text-muted")}>
                    {m.validatedAt ? <CheckCheck className="size-3.5 shrink-0" /> : <Clock className="size-3.5 shrink-0" />}
                    {stageText(m.stage)}
                    {!m.validatedAt && ` · ${tr("to validate")}`}
                  </p>
                ) : (
                  <p className="mt-0.5 text-[12.5px] text-muted">{tr("Not started yet")}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
