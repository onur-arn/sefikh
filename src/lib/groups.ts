import "server-only";
import { db } from "@/lib/db";
import { LISTED_COMPANY } from "@/lib/access";
import { clientSideUserIds } from "@/lib/messaging";

// Groupes de projet : une discussion par projet entre le créatif (architecte, et son équipe Premium),
// jusqu'à 5 artisans et l'équipe SEFIKH (admins, en lecture, avertis de chaque étape).

export const MAX_GROUP_MAKERS = 5;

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

/** Artisans que le créatif peut ajouter : tous les ateliers en ligne. */
export async function eligibleCompanyIds() {
  const companies = await db.company.findMany({ where: LISTED_COMPANY, select: { id: true } });
  return new Set(companies.map((c) => c.id));
}

/** Artisans proposés au créatif : ceux du projet d'abord, puis ceux déjà contactés, puis tous les autres. */
export async function eligibleCompanies(workspaceId: string, projectId: string) {
  const [companies, convs] = await Promise.all([
    db.company.findMany({ where: LISTED_COMPANY, orderBy: { name: "asc" }, select: { id: true, name: true, kind: true, city: true, country: true } }),
    db.conversation.findMany({ where: { clientId: workspaceId }, select: { projectId: true, companyId: true } }),
  ]);
  const rank = (id: string) => (convs.some((c) => c.companyId === id && c.projectId === projectId) ? 2 : convs.some((c) => c.companyId === id) ? 1 : 0);
  return companies
    .map((c) => ({ id: c.id, name: c.name, detail: [c.city, c.country].filter(Boolean).join(", "), kind: c.kind, rank: rank(c.id) }))
    .sort((a, b) => b.rank - a.rank);
}
