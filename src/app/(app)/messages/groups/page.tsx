import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { groupWhere } from "@/lib/groups";
import { stageText } from "@/lib/progress";
import { EmptyState } from "@/components/ui/misc";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Project groups"), robots: { index: false } };
}

/** Groupes de projet de l'utilisateur (tous pour un admin), les plus actifs d'abord. */
export default async function GroupsPage() {
  const user = await requireUser("/messages/groups");
  const tr = await getT();
  const groups = await db.projectGroup.findMany({
    where: groupWhere(user),
    orderBy: { lastMessageAt: "desc" },
    include: {
      project: { select: { title: true, owner: { select: { name: true, clientProfile: { select: { studioName: true } } } }, progress: { select: { companyId: true, stage: true, validatedAt: true } } } },
      members: { include: { company: { select: { name: true } } } },
    },
  });
  const unread = new Set(
    (await db.notification.findMany({ where: { userId: user.id, readAt: null, link: { startsWith: "/messages/groups/" } }, select: { link: true } })).map((n) => n.link),
  );

  return (
    <div className="container-x py-10">
      <Link href="/messages" className="folio inline-flex items-center gap-1.5 hover:text-ink">
        <ArrowLeft className="size-3.5" /> {tr("Messages")}
      </Link>
      <h1 className="display mt-4 text-4xl">{tr("Project groups")}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {user.role === "PRO"
          ? tr("The groups of the projects you work on: talk with the architect and the other makers, and post your progress.")
          : tr("One group per project with up to 5 makers: follow the progress of each one and validate their stages. Create a group from one of your projects.")}
      </p>
      {groups.length === 0 ? (
        <div className="mt-8">
        <EmptyState icon={<Users className="size-8" strokeWidth={1.3} />} title={tr("No project group yet")}>
          {user.role === "PRO" ? tr("You will see here the groups an architect adds you to.") : tr("Open one of your projects and create its group.")}
        </EmptyState>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {groups.map((g) => {
            const prog = g.project.progress.filter((x) => g.members.some((m) => m.companyId === x.companyId));
            const done = prog.filter((x) => x.stage === "DONE" && x.validatedAt).length;
            const pending = prog.filter((x) => !x.validatedAt).length;
            return (
              <li key={g.id}>
                <Link href={`/messages/groups/${g.id}`} className="block h-full border border-line bg-paper p-5 transition hover:border-ink/30">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="display text-2xl">{g.name}</h2>
                    {unread.has(`/messages/groups/${g.id}`) && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-brass" aria-label={tr("Unread")} />}
                  </div>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {g.project.owner.clientProfile?.studioName || g.project.owner.name} · {tr.relative(g.lastMessageAt)}
                  </p>
                  <p className="mt-3 text-[13px] text-ink-soft">{g.members.map((m) => m.company.name).join(", ")}</p>
                  <p className="mt-3 text-[12.5px]">
                    <span className="text-success">{tr("{done}/{total} finished", { done, total: g.members.length })}</span>
                    {pending > 0 && <span className="text-brass"> · {tr("{count} stage(s) to validate", { count: pending })}</span>}
                  </p>
                  {user.role === "PRO" && (() => {
                    const m = prog.find((x) => x.companyId === user.company?.id);
                    return m ? <p className="mt-1 text-[12.5px] text-muted">{stageText(tr, m.stage)}</p> : null;
                  })()}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
