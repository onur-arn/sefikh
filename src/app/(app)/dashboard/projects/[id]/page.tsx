import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCheck, Download, FileSignature, FileText, Hammer, MessageCircle, Pencil, Sparkles, Users } from "lucide-react";
import { quoteSummary } from "@/lib/progress";
import { QuoteLine, StageLine } from "@/components/messages/progress";
import { eligibleCompanies } from "@/lib/groups";
import { GroupMembersForm } from "@/components/messages/group-members-form";
import { createGroupAction } from "@/app/(app)/messages/groups/actions";
import { requireRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { projectQuery } from "@/lib/projects";
import { runSearch } from "@/lib/search";
import { parseList } from "@/lib/utils";
import { MakerCard } from "@/components/makers/maker-card";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/misc";
import { ProjectActions } from "@/components/dashboard/project-actions";
import { canSeeMakers } from "@/lib/access";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Project"), robots: { index: false } };
}

export default async function ProjectPage({ params, searchParams }: PageProps<"/dashboard/projects/[id]">) {
  const tr = await getT();
  const { id } = await params;
  const { created } = await searchParams;
  const user = await requireRole("CLIENT");
  const p = await db.project.findFirst({
    where: { id, ownerId: user.workspaceId },
    include: {
      files: { orderBy: { createdAt: "desc" } },
      group: { select: { id: true, name: true, members: { select: { companyId: true, company: { select: { name: true } } } } } },
      progress: { select: { companyId: true, stage: true, stageAt: true, validatedAt: true } },
      conversations: {
        orderBy: { lastMessageAt: "desc" },
        include: {
          company: { select: { id: true, name: true, slug: true } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
          quotes: { where: { status: { not: "DRAFT" } }, orderBy: { createdAt: "desc" }, select: { id: true, number: true, status: true, totalTtc: true, issuerSignedAt: true, respondedAt: true } },
        },
      },
    },
  });
  if (!p) notFound();
  // Sans offre payante : ni résultats (ils échapperaient au quota de recherches) ni noms de makers.
  const access = canSeeMakers(user);
  const matches = access ? (await runSearch(projectQuery(p))).results.slice(0, 8) : [];
  const conversations = access ? p.conversations : [];
  const groupCompanies = access && !p.group ? await eligibleCompanies(user.workspaceId, p.id) : [];
  // Avancement : chaque artisan du projet (discussion individuelle ou groupe), son étape et ses devis.
  const makers = new Map<string, { name: string; conversationId: string | null }>();
  for (const c of conversations) if (!makers.has(c.company.id)) makers.set(c.company.id, { name: c.company.name, conversationId: c.id });
  for (const m of access ? (p.group?.members ?? []) : []) if (!makers.has(m.companyId)) makers.set(m.companyId, { name: m.company.name, conversationId: null });
  const progressRows = [...makers].map(([companyId, m]) => {
    const pr = p.progress.find((x) => x.companyId === companyId);
    const qs = conversations.filter((c) => c.company.id === companyId).flatMap((c) => c.quotes);
    return { companyId, ...m, stage: pr?.stage ?? null, validatedAt: pr?.validatedAt?.toISOString() ?? null, quotes: quoteSummary(qs) };
  });
  const finished = progressRows.filter((r) => r.stage === "DONE" && r.validatedAt).length;
  // Suivi des devis du projet : signé des deux côtés = « Bon pour accord » du client + signature de l'artisan.
  const quotes = conversations.flatMap((c) => c.quotes.map((q) => ({ ...q, company: c.company.name })));
  const quoteState = (q: (typeof quotes)[number]) =>
    q.status === "ACCEPTED" && q.issuerSignedAt
      ? { label: tr("Signed by both parties"), tone: "success" as const }
      : q.status === "ACCEPTED"
        ? { label: tr("Accepted — awaiting the maker's signature"), tone: "brass" as const }
        : q.status === "DECLINED"
          ? { label: tr("Declined"), tone: "danger" as const }
          : { label: tr("Awaiting your response"), tone: "neutral" as const };

  const recap: [string, string | null][] = [
    [tr("Type"), tr(p.projectType)],
    [tr("Location"), [p.city, p.region, p.country].filter(Boolean).join(", ")],
    [tr("Size"), p.size],
    [tr("Spaces"), parseList<string>(p.spaceTypes).map((x) => tr(x)).join(", ")],
    [tr("Style"), tr(p.style)],
    [tr("Materials"), parseList<string>(p.materials).map((x) => tr(x)).join(" / ")],
    [tr("Colours & finishes"), p.colorsFinishes],
    [tr("Looking for"), [tr(p.lookingFor), tr(p.productionType)].filter(Boolean).join(" — ")],
    [tr("Quantities"), tr(p.quantities)],
    [tr("Technical requirements"), p.technicalReqs],
    [tr("Timeline"), tr(p.timeline)],
    [tr("Budget"), tr(p.budget)],
    [tr("Completion"), p.completionDate ? tr.date(p.completionDate) : null],
    [tr("Professionals"), parseList<string>(p.professionalTypes).map((x) => tr(x)).join(", ")],
    [tr("Services"), parseList<string>(p.services).map((x) => tr(x)).join(", ")],
    [tr("Reach"), tr(p.reach)],
  ];

  return (
    <div className="space-y-12">
      {created && (
        <p className="rounded-none bg-success/10 px-4 py-3 text-sm text-success">
          {tr("Your project is saved. Here are the makers and specialists matching your requirements — contact them directly from their profile.")}</p>
      )}
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Link href="/dashboard/projects" className="text-[12px] text-muted hover:text-ink">
            {tr("← My projects")}</Link>
          <h1 className="display mt-2 text-4xl sm:text-5xl">{tr(p.title)}</h1>
          <div className="mt-3 flex items-center gap-2">
            <Badge tone={p.status === "ACTIVE" ? "success" : "neutral"}>{p.status === "ACTIVE" ? tr("Active") : tr("Archived")}</Badge>
            <span className="text-[12px] text-muted">{tr("Created {date}", { date: tr.date(p.createdAt) })}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/dashboard/projects/${p.id}/edit`} variant="secondary">
            <Pencil className="size-4" /> {" "}{tr("Modify")}</ButtonLink>
          <ProjectActions id={p.id} status={p.status} />
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="p-6 sm:p-8">
          <p className="inline-block rounded-sm bg-ink px-4 py-1.5 text-[13px] font-semibold text-paper">{tr("Project recap")}</p>
          {p.description && <p className="mt-6 leading-relaxed text-ink-soft">{tr(p.description)}</p>}
          <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {recap
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="border-b border-line pb-2.5">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{k}</dt>
                  <dd className="mt-0.5 text-[14px]">{v}</dd>
                </div>
              ))}
          </dl>
          {p.notes && <p className="mt-6 text-sm italic text-muted">“{p.notes}”</p>}
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <MessageCircle className="size-4 text-brass" /> {" "}{tr("Conversations ({length})", { length: conversations.length })}</h2>
            <ul className="mt-3 divide-y divide-line">
              {conversations.length === 0 ? (
                <li className="py-4 text-[13px] text-muted">{tr("Contact a maker below — the conversation will be linked to this project.")}</li>
              ) : (
                conversations.map((c) => (
                  <li key={c.id}>
                    <Link href={`/messages?c=${c.id}`} className="block py-3 hover:opacity-75">
                      <p className="flex justify-between text-[13.5px] font-medium">
                        {c.company.name} <span className="text-[11px] font-normal text-muted">{tr.relative(c.lastMessageAt)}</span>
                      </p>
                      <p className="truncate text-[12.5px] text-muted">{tr(c.messages[0]?.body)}</p>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </Card>
          {access && progressRows.length > 0 && (
            <Card className="p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Hammer className="size-4 text-brass" /> {" "}{tr("Project progress")}
                <span className="ml-auto text-[12px] font-normal text-muted">{tr("{done}/{total} finished", { done: finished, total: progressRows.length })}</span>
              </h2>
              <ul className="mt-3 divide-y divide-line">
                {progressRows.map((r) => (
                  <li key={r.companyId} className="space-y-1 py-3">
                    {r.conversationId ? (
                      <Link href={`/messages?c=${r.conversationId}`} className="text-[13.5px] font-medium hover:underline">{r.name}</Link>
                    ) : (
                      <p className="text-[13.5px] font-medium">{r.name}</p>
                    )}
                    <StageLine stage={r.stage} validatedAt={r.validatedAt} />
                    <QuoteLine quotes={r.quotes} />
                  </li>
                ))}
              </ul>
              {progressRows.some((r) => r.stage && !r.validatedAt) && <p className="mt-2 text-[12.5px] text-brass">{tr("Validate the stages from the conversation or the project group.")}</p>}
            </Card>
          )}
          {access && (
            <Card className="p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Users className="size-4 text-brass" /> {" "}{tr("Project group")}</h2>
              {p.group ? (
                <>
                  <p className="mt-2 text-[13px] text-muted">{p.group.members.map((m) => m.company.name).join(", ")}</p>
                  <ButtonLink href={`/messages/groups/${p.group.id}`} variant="secondary" size="sm" className="mt-4">{tr("Open the group")}</ButtonLink>
                </>
              ) : (
                <details className="mt-2">
                  <summary className="cursor-pointer text-[13px] text-ink-soft">{tr("Bring up to 5 makers together in one discussion and follow the progress of each one.")} <span className="font-medium text-brass-dark underline">{tr("Create the group")}</span></summary>
                  <div className="mt-4">
                    <GroupMembersForm action={createGroupAction} companies={groupCompanies} hidden={{ projectId: p.id }} defaultName={tr(p.title)} submitLabel={tr("Create the group")} />
                  </div>
                </details>
              )}
            </Card>
          )}
          {quotes.length > 0 && (
            <Card className="p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <FileSignature className="size-4 text-brass" /> {" "}{tr("Quotes ({length})", { length: quotes.length })}</h2>
              <ul className="mt-3 divide-y divide-line">
                {quotes.map((q) => {
                  const st = quoteState(q);
                  const signed = q.status === "ACCEPTED" && !!q.issuerSignedAt;
                  return (
                    <li key={q.id} className="py-3">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/messages/quotes/${q.id}`} className="min-w-0 hover:opacity-75">
                          <p className="text-[13.5px] font-medium">{q.number} · {q.company}</p>
                          <p className="text-[12.5px] text-muted">{tr.money(Math.round(q.totalTtc * 100))} {tr("incl. VAT")}</p>
                        </Link>
                        <Badge tone={st.tone} className="shrink-0">{signed && <CheckCheck className="size-3" />}{st.label}</Badge>
                      </div>
                      {signed && (
                        <a href={`/api/quotes/${q.id}/pdf`} className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-brass-dark hover:underline">
                          <Download className="size-3.5" /> {tr("Download the signed quote (PDF)")}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <FileText className="size-4 text-brass" /> {" "}{tr("References & documents ({length})", { length: p.files.length })}</h2>
            <ul className="mt-3 space-y-2">
              {p.files.map((f) => (
                <li key={f.id}>
                  <a href={`/files/${f.key}?download=${encodeURIComponent(f.name)}`} className="flex items-center gap-2 text-[13px] hover:underline">
                    <span className="truncate">{f.name}</span>
                    <span className="ml-auto shrink-0 text-[11px] text-muted">{tr.bytes(f.size)}</span>
                  </a>
                </li>
              ))}
            </ul>
            <Link href={`/dashboard/documents?project=${p.id}`} className="mt-3 inline-block text-[13px] font-medium text-brass-dark hover:underline">
              {tr("Manage documents")}</Link>
          </Card>
        </div>
      </div>

      <section>
        <p className="eyebrow flex items-center gap-1.5">
          <Sparkles className="size-3.5" /> {" "}{tr("Matching makers")}</p>
        <h2 className="display mt-2 text-3xl sm:text-4xl">{tr("Here are {length} makers and specialists matching your project requirements.", { length: matches.length })}</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {matches.map((r) => (
            <MakerCard key={r.id} maker={r} source="SEARCH" />
          ))}
        </div>
      </section>
    </div>
  );
}
