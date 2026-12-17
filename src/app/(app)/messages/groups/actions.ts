"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { canContactMakers } from "@/lib/messaging";
import { eligibleCompanyIds, getGroupForUser, groupLink, groupParticipants, MAX_GROUP_MAKERS } from "@/lib/groups";
import { notifyUsers } from "@/lib/progress";

type State = { error?: string } | null;

function pickedCompanies(formData: FormData) {
  return [...new Set(formData.getAll("companyId").map(String).filter(Boolean))];
}

/** Création du groupe d'un projet par le créatif (1 à 5 artisans déjà contactés). */
export async function createGroupAction(_: State, formData: FormData): Promise<State> {
  const me = await requireUser();
  if (me.role !== "CLIENT" && me.role !== "ADMIN") return { error: "Not found" };
  if (!canContactMakers(me)) return { error: "Upgrade to Pro to contact makers." };
  const project = await db.project.findFirst({ where: { id: String(formData.get("projectId") ?? ""), ownerId: me.workspaceId }, select: { id: true, title: true, group: { select: { id: true } } } });
  if (!project) return { error: "Not found" };
  if (project.group) redirect(groupLink(project.group.id));

  const allowed = await eligibleCompanyIds();
  const ids = pickedCompanies(formData).filter((c) => allowed.has(c));
  if (ids.length === 0) return { error: "Choose at least one maker." };
  if (ids.length > MAX_GROUP_MAKERS) return { error: "Up to 5 makers per group." };
  const name = String(formData.get("name") ?? "").trim().slice(0, 120) || project.title;

  const group = await db.projectGroup.create({
    data: { projectId: project.id, name, createdById: me.id, members: { create: ids.map((companyId) => ({ companyId })) } },
    include: { project: { select: { ownerId: true } }, members: { include: { company: { select: { userId: true } } } } },
  });
  const people = await groupParticipants(group);
  const by = me.clientProfile?.studioName || me.name;
  await notifyUsers(people.makers, groupLink(group.id), (tr) => ({ title: tr("{name} added you to the project group {group}", { name: by, group: name }) }));
  await notifyUsers(people.admins.filter((u) => u !== me.id), groupLink(group.id), (tr) => ({ title: tr("New project group: {group}", { group: name }), body: tr("{count} maker(s)", { count: ids.length }) }));
  redirect(groupLink(group.id));
}

/** Ajout / retrait d'artisans par le créatif (5 au plus). Les messages des artisans retirés restent dans le fil. */
export async function updateGroupMembersAction(_: State, formData: FormData): Promise<State> {
  const me = await requireUser();
  const found = await getGroupForUser(me, String(formData.get("groupId") ?? ""));
  if (!found || found.role !== "client") return { error: "Not found" };
  if (!canContactMakers(me)) return { error: "Upgrade to Pro to contact makers." };
  const { group } = found;
  const allowed = await eligibleCompanyIds();
  const current = new Set(group.members.map((m) => m.companyId));
  // Un artisan déjà membre reste sélectionnable même si son atelier n'est plus en ligne.
  const ids = pickedCompanies(formData).filter((c) => allowed.has(c) || current.has(c));
  if (ids.length === 0) return { error: "Choose at least one maker." };
  if (ids.length > MAX_GROUP_MAKERS) return { error: "Up to 5 makers per group." };
  const added = ids.filter((c) => !current.has(c));
  const removed = [...current].filter((c) => !ids.includes(c));
  const name = String(formData.get("name") ?? "").trim().slice(0, 120) || group.name;

  await db.$transaction([
    db.projectGroupMember.deleteMany({ where: { groupId: group.id, companyId: { in: removed } } }),
    ...added.map((companyId) => db.projectGroupMember.create({ data: { groupId: group.id, companyId } })),
    db.projectGroup.update({ where: { id: group.id }, data: { name } }),
  ]);
  if (added.length) {
    const users = await db.company.findMany({ where: { id: { in: added } }, select: { userId: true } });
    const by = me.clientProfile?.studioName || me.name;
    await notifyUsers(users.map((u) => u.userId), groupLink(group.id), (tr) => ({ title: tr("{name} added you to the project group {group}", { name: by, group: name }) }));
  }
  revalidatePath(groupLink(group.id));
  return null;
}
