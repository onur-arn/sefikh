"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { randomToken, sha256 } from "@/lib/auth/crypto";
import { sendEmail } from "@/lib/mail";
import { teamInviteTemplate } from "@/lib/mail/templates";
import { rateLimit } from "@/lib/rate-limit";
import { canManageTeam, INVITE_DAYS, teamOverview } from "@/lib/team";
import { TEAM_PLANS } from "@/lib/team-plans";
import { emailSchema, fieldErrors, type FormState } from "@/lib/validation";

export async function inviteMemberAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!canManageTeam(user)) return { error: "Only the holder of a Premium plan can invite a team." };
  const parsed = z.object({ email: emailSchema }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Please check the fields.", fieldErrors: fieldErrors(parsed.error) };
  const email = parsed.data.email.toLowerCase();
  if (!rateLimit(`team-invite:${user.id}`, 20, 60 * 60_000).ok) return { error: "Too many attempts." };
  if (email === user.email.toLowerCase()) return { error: "You are already part of your team." };

  const { seats, used, invites } = await teamOverview(user.id);
  const again = invites.some((i) => i.email === email);
  if (!again && used >= seats) return { error: "All the accesses of your plan are in use. Remove a member or contact us to add an access." };
  const existing = await db.user.findUnique({ where: { email }, select: { role: true, teamMembership: { select: { team: { select: { ownerId: true } } } } } });
  if (existing?.teamMembership?.team.ownerId === user.id) return { error: "This person is already a member of your team." };
  if (existing && existing.role !== "CLIENT") return { error: "This address belongs to a maker account: only creative accounts can join a team." };

  const team = await db.team.upsert({ where: { ownerId: user.id }, create: { ownerId: user.id }, update: {} });
  const token = randomToken();
  await db.teamInvite.deleteMany({ where: { teamId: team.id, email, acceptedAt: null } });
  await db.teamInvite.create({ data: { teamId: team.id, email, tokenHash: sha256(token), expiresAt: new Date(Date.now() + INVITE_DAYS * 86400_000) } });
  await sendEmail({ to: email, ...teamInviteTemplate({ inviterName: user.clientProfile?.studioName || user.name, token, hasAccount: !!existing }, user.locale) });
  revalidatePath("/dashboard/team");
  return { success: "Invitation sent. It is valid for 7 days." };
}

export async function cancelInviteAction(formData: FormData) {
  const user = await requireUser();
  await db.teamInvite.deleteMany({ where: { id: String(formData.get("id")), team: { ownerId: user.id }, acceptedAt: null } });
  revalidatePath("/dashboard/team");
}

export async function removeMemberAction(formData: FormData) {
  const user = await requireUser();
  await db.teamMember.deleteMany({ where: { id: String(formData.get("id")), team: { ownerId: user.id } } });
  revalidatePath("/dashboard/team");
}

export async function leaveTeamAction() {
  const user = await requireUser();
  await db.teamMember.deleteMany({ where: { userId: user.id } });
  redirect("/dashboard");
}

/** Accepter une invitation : réservée au compte créatif dont l'e-mail confirmé est celui de l'invitation. */
export async function acceptInviteAction(formData: FormData) {
  const user = await requireUser("/dashboard");
  const invite = await db.teamInvite.findUnique({ where: { id: String(formData.get("id")) }, include: { team: { include: { owner: { select: { plan: true } }, _count: { select: { members: true } } } } } });
  const ok =
    invite &&
    !invite.acceptedAt &&
    invite.expiresAt > new Date() &&
    invite.email === user.email.toLowerCase() &&
    !!user.emailVerifiedAt &&
    user.role === "CLIENT" &&
    invite.team.ownerId !== user.id &&
    TEAM_PLANS.includes(invite.team.owner.plan);
  if (!ok) redirect("/dashboard?notice=invite-invalid");
  // Un titulaire qui a déjà des membres ne peut pas rejoindre une autre équipe.
  const owns = await db.team.findUnique({ where: { ownerId: user.id }, select: { _count: { select: { members: true } } } });
  if (owns && owns._count.members > 0) redirect("/dashboard?notice=invite-owner");
  await db.$transaction([
    db.teamMember.deleteMany({ where: { userId: user.id } }),
    db.teamMember.create({ data: { teamId: invite!.teamId, userId: user.id } }),
    db.teamInvite.update({ where: { id: invite!.id }, data: { acceptedAt: new Date() } }),
  ]);
  redirect("/dashboard?notice=team-joined");
}
