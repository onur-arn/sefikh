import "server-only";
import { db } from "@/lib/db";
import { translatorFor } from "@/i18n/server";
import { clientSideUserIds } from "@/lib/messaging";
import { notify } from "@/lib/notifications";
import { publish } from "@/lib/realtime";

// Groupes de projet : une discussion par projet entre le créatif (architecte, et son équipe Premium),
// jusqu'à 5 artisans et l'équipe SEFIKH (admins, en lecture, avertis de chaque étape).

export const MAX_GROUP_MAKERS = 5;
export const GROUP_STAGES = ["STARTED", "IN_PROGRESS", "DONE"] as const;
export type GroupStage = (typeof GROUP_STAGES)[number];
export const isGroupStage = (s: unknown): s is GroupStage => GROUP_STAGES.includes(s as GroupStage);

/** Libellé d'une étape (mêmes textes que dans src/components/messages/group-chat.tsx). */
export function stageText(tr: (k: string) => string, stage: string) {
  return stage === "STARTED" ? tr("OK, I'm working on the project") : stage === "IN_PROGRESS" ? tr("I'm currently making the project") : tr("My part of the project is finished");
}

type Me = { id: string; role: string; workspaceId: string; company?: { id: string } | null };
export type GroupRole = "client" | "pro" | "admin";

export const groupLink = (id: string) => `/messages/groups/${id}`;

/** Groupes visibles par l'utilisateur : ceux de ses projets, ceux de son atelier ; tous pour un admin. */
export function groupWhere(me: Me) {
  if (me.role === "ADMIN") return {};
  const or: object[] = [{ project: { ownerId: me.workspaceId } }];
  if (me.company) or.push({ members: { some: { companyId: me.company.id } } });
  return { OR: or };
}

/** Groupe et rôle de l'utilisateur dedans, ou null s'il n'y a pas accès. */
export async function getGroupForUser(me: Me, id: string) {
  const group = await db.projectGroup.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, title: true, ownerId: true, city: true, country: true } },
      members: { orderBy: { createdAt: "asc" }, include: { company: { select: { id: true, name: true, slug: true, logoKey: true, userId: true } } } },
    },
  });
  if (!group) return null;
  let role: GroupRole | null = null;
  if (group.project.ownerId === me.workspaceId) role = "client";
  else if (me.company && group.members.some((m) => m.companyId === me.company!.id)) role = "pro";
  else if (me.role === "ADMIN") role = "admin";
  return role ? { group, role } : null;
}

/** Tous les participants : côté client (titulaire + équipe), artisans membres, admins. */
export async function groupParticipants(group: { project: { ownerId: string }; members: { company: { userId: string } }[] }) {
  const [client, admins] = await Promise.all([clientSideUserIds(group.project.ownerId), db.user.findMany({ where: { role: "ADMIN" }, select: { id: true } })]);
  return { client, makers: group.members.map((m) => m.company.userId), admins: admins.map((a) => a.id) };
}

/** Prévient des utilisateurs (notification dans le site, une seule non lue par groupe et par personne). */
export async function notifyGroup(userIds: string[], groupId: string, build: (tr: ReturnType<typeof translatorFor>) => { title: string; body?: string }, opts: { dedupe?: boolean } = {}) {
  const link = groupLink(groupId);
  const users = await db.user.findMany({ where: { id: { in: [...new Set(userIds)] } }, select: { id: true, locale: true } });
  for (const u of users) {
    if (opts.dedupe && (await db.notification.findFirst({ where: { userId: u.id, link, readAt: null } }))) continue;
    await notify(u.id, { type: "MESSAGE", link, ...build(translatorFor(u.locale)) });
  }
  publish(users.map((u) => u.id), { type: "conversations" });
}

/** Artisans que le créatif peut ajouter : ceux avec qui son espace a déjà une conversation. */
export async function eligibleCompanyIds(workspaceId: string) {
  const convs = await db.conversation.findMany({ where: { clientId: workspaceId }, select: { companyId: true } });
  return new Set(convs.map((c) => c.companyId));
}

/** Artisans proposés au créatif : ceux du projet d'abord, puis les autres conversations. */
export async function eligibleCompanies(workspaceId: string, projectId: string) {
  const convs = await db.conversation.findMany({
    where: { clientId: workspaceId },
    orderBy: { lastMessageAt: "desc" },
    select: { projectId: true, company: { select: { id: true, name: true } } },
  });
  const seen = new Map<string, { id: string; name: string; onProject: boolean }>();
  for (const c of convs) {
    const prev = seen.get(c.company.id);
    seen.set(c.company.id, { ...c.company, onProject: (prev?.onProject ?? false) || c.projectId === projectId });
  }
  return [...seen.values()].sort((a, b) => Number(b.onProject) - Number(a.onProject));
}
