import type { Metadata } from "next";
import Link from "next/link";
import { CheckCheck, Clock, FileSignature, Users } from "lucide-react";
import { db } from "@/lib/db";
import { stageText } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Project follow-up"), robots: { index: false } };
}

type Quote = { id: string; number: string; status: string; issuerSignedAt: Date | null; totalTtc: number };
type Row = { key: string; client: string; clientEmail: string; title: string; projectId: string | null; group: { id: string } | null; lastAt: Date; makers: { name: string; slug: string; stage: string | null; validatedAt: Date | null; stageAt: Date | null; quotes: Quote[] }[] };

const QUOTE_SELECT = { select: { id: true, number: true, status: true, issuerSignedAt: true, totalTtc: true }, where: { status: { not: "DRAFT" } } } as const;

/**
 * Suivi des projets pour l'équipe SEFIKH : pour chaque projet (et chaque échange hors projet qui a avancé),
 * les artisans, leur étape (validée ou non) et l'état de leurs devis.
 */
export default async function AdminProjectsPage({ searchParams }: PageProps<"/admin/projects">) {
  const tr = await getT();
  const { filter } = await searchParams;
  const [projects, loose] = await Promise.all([
    db.project.findMany({
      where: { OR: [{ conversations: { some: {} } }, { group: { isNot: null } }] },
      include: {
        owner: { select: { name: true, email: true, clientProfile: { select: { studioName: true } } } },
        group: { select: { id: true, lastMessageAt: true, members: { select: { company: { select: { id: true, name: true, slug: true } } } } } },
        progress: true,
        conversations: { select: { lastMessageAt: true, company: { select: { id: true, name: true, slug: true } }, quotes: QUOTE_SELECT } },
      },
    }),
    // Échanges sans projet : seulement ceux qui ont un devis envoyé ou un avancement.
    db.conversation.findMany({
      where: { projectId: null, OR: [{ quotes: { some: { status: { not: "DRAFT" } } } }, { id: { in: (await db.makerProgress.findMany({ where: { conversationId: { not: null } }, select: { conversationId: true } })).map((p) => p.conversationId!) } }] },
      include: { client: { select: { name: true, email: true, clientProfile: { select: { studioName: true } } } }, company: { select: { id: true, name: true, slug: true } }, quotes: QUOTE_SELECT },
    }),
  ]);
  const looseProgress = await db.makerProgress.findMany({ where: { conversationId: { in: loose.map((c) => c.id) } } });

  const rows: Row[] = [
    ...projects.map((p) => {
      const makers = new Map<string, Row["makers"][number]>();
      const add = (c: { id: string; name: string; slug: string }) => {
        if (makers.has(c.id)) return makers.get(c.id)!;
        const pr = p.progress.find((x) => x.companyId === c.id);
        const m = { name: c.name, slug: c.slug, stage: pr?.stage ?? null, validatedAt: pr?.validatedAt ?? null, stageAt: pr?.stageAt ?? null, quotes: [] as Quote[] };
        makers.set(c.id, m);
        return m;
      };
      for (const c of p.conversations) add(c.company).quotes.push(...c.quotes);
      for (const m of p.group?.members ?? []) add(m.company);
      const dates = [p.updatedAt, p.group?.lastMessageAt, ...p.conversations.map((c) => c.lastMessageAt), ...p.progress.map((x) => x.updatedAt)].filter((d): d is Date => !!d);
      return {
        key: p.id,
        client: p.owner.clientProfile?.studioName || p.owner.name,
        clientEmail: p.owner.email,
        title: p.title,
        projectId: p.id,
        group: p.group ? { id: p.group.id } : null,
        lastAt: new Date(Math.max(...dates.map((d) => d.getTime()))),
        makers: [...makers.values()],
      };
    }),
    ...loose.map((c) => {
      const pr = looseProgress.find((x) => x.conversationId === c.id);
      return {
        key: c.id,
        client: c.client.clientProfile?.studioName || c.client.name,
        clientEmail: c.client.email,
        title: c.subject?.startsWith("Enquiry for ") ? tr("Enquiry for {name}", { name: c.subject.slice(12) }) : (c.subject ?? tr("Conversation without project")),
        projectId: null,
        group: null,
        lastAt: c.lastMessageAt,
        makers: [{ name: c.company.name, slug: c.company.slug, stage: pr?.stage ?? null, validatedAt: pr?.validatedAt ?? null, stageAt: pr?.stageAt ?? null, quotes: c.quotes }],
      };
    }),
  ].sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());

  const signed = (q: Quote) => q.status === "ACCEPTED" && !!q.issuerSignedAt;
  const toValidate = (r: Row) => r.makers.some((m) => m.stage && !m.validatedAt);
  const hasSigned = (r: Row) => r.makers.some((m) => m.quotes.some(signed));
  const shown = filter === "pending" ? rows.filter(toValidate) : filter === "signed" ? rows.filter(hasSigned) : rows;
  const stats = [
    [tr("Projects followed"), rows.length],
    [tr("Stages to validate"), rows.reduce((n, r) => n + r.makers.filter((m) => m.stage && !m.validatedAt).length, 0)],
    [tr("Signed quotes"), rows.reduce((n, r) => n + r.makers.reduce((k, m) => k + m.quotes.filter(signed).length, 0), 0)],
    [tr("Parts finished"), rows.reduce((n, r) => n + r.makers.filter((m) => m.stage === "DONE" && m.validatedAt).length, 0)],
  ] as const;
  const quoteLabel = (q: Quote) => (signed(q) ? tr("Signed by both parties") : q.status === "ACCEPTED" ? tr("Accepted — awaiting the maker's signature") : q.status === "DECLINED" ? tr("Declined") : tr("Awaiting response"));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="display text-3xl">{tr("Project follow-up")}</h1>
        <p className="mt-1 text-sm text-muted">{tr("Every project with makers: progress of each maker, validation by the architect and quotes.")}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, n]) => (
          <div key={label} className="border border-line bg-paper p-4">
            <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</dt>
            <dd className="display mt-1 text-3xl">{n}</dd>
          </div>
        ))}
      </dl>
      <nav className="flex gap-2 text-[13px]">
        {[
          [undefined, tr("All")],
          ["pending", tr("Stages to validate")],
          ["signed", tr("With a signed quote")],
        ].map(([f, label]) => (
          <Link key={label} href={f ? `/admin/projects?filter=${f}` : "/admin/projects"} className={cn("border px-3 py-1", filter === f ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/40")}>
            {label}
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="text-sm text-muted">{tr("Nothing here.")}</p>
      ) : (
        <ul className="space-y-4">
          {shown.map((r) => (
            <li key={r.key} className="border border-line bg-paper p-5">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="display mr-auto text-2xl">{tr(r.title)}</h2>
                {r.group && (
                  <Link href={`/messages/groups/${r.group.id}`} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-brass-dark hover:underline">
                    <Users className="size-3.5" /> {tr("Project group")}
                  </Link>
                )}
                <span className="text-[12px] text-muted">{tr.relative(r.lastAt)}</span>
              </div>
              <p className="mt-0.5 text-[13px] text-muted">
                {r.client} · <a href={`mailto:${r.clientEmail}`} className="underline">{r.clientEmail}</a>
                {!r.projectId && <> · {tr("Conversation without project")}</>}
              </p>
              <table className="mt-4 w-full text-left text-[13px]">
                <thead className="text-[11px] uppercase tracking-[0.1em] text-muted">
                  <tr className="border-b border-line">
                    <th className="py-2 pr-4 font-normal">{tr("Maker")}</th>
                    <th className="py-2 pr-4 font-normal">{tr("Progress")}</th>
                    <th className="py-2 font-normal">{tr("Quotes")}</th>
                  </tr>
                </thead>
                <tbody>
                  {r.makers.map((m) => (
                    <tr key={m.slug} className="border-b border-line/60 align-top last:border-0">
                      <td className="py-2.5 pr-4">
                        <Link href={`/makers/${m.slug}`} className="font-medium hover:underline">{m.name}</Link>
                      </td>
                      <td className="py-2.5 pr-4">
                        {m.stage ? (
                          <span className={cn("inline-flex items-start gap-1", m.validatedAt ? "text-success" : "text-ink-soft")}>
                            {m.validatedAt ? <CheckCheck className="mt-0.5 size-3.5 shrink-0" /> : <Clock className="mt-0.5 size-3.5 shrink-0 text-brass" />}
                            <span>
                              {stageText(tr, m.stage)}
                              <span className="block text-[11.5px] text-muted">{m.validatedAt ? tr("Validated on {date}", { date: tr.date(m.validatedAt) }) : tr("To validate since {date}", { date: tr.date(m.stageAt!) })}</span>
                            </span>
                          </span>
                        ) : (
                          <span className="text-muted">{tr("Not started yet")}</span>
                        )}
                      </td>
                      <td className="py-2.5">
                        {m.quotes.length === 0 ? (
                          <span className="text-muted">{tr("No quote yet")}</span>
                        ) : (
                          <ul className="space-y-1">
                            {m.quotes.map((q) => (
                              <li key={q.id}>
                                <Link href={`/messages/quotes/${q.id}`} className={cn("inline-flex items-center gap-1 hover:underline", signed(q) ? "text-success" : "")}>
                                  <FileSignature className="size-3.5 shrink-0" /> {q.number} · {tr.money(Math.round(q.totalTtc * 100))} · {quoteLabel(q)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
