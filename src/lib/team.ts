import "server-only";
import { db } from "@/lib/db";
import { activeSubscription } from "@/lib/billing";
import { INCLUDED_SEATS, TEAM_PLANS } from "@/lib/team-plans";

/** Durée de validité d'une invitation. */
export const INVITE_DAYS = 7;

/** Le titulaire d'une offre Premium peut inviter (pas un membre invité lui-même). */
export function canManageTeam(user: { role: string; plan: string; teamOwner: unknown }) {
  return user.role === "CLIENT" && !user.teamOwner && TEAM_PLANS.includes(user.plan);
}

/** Équipe du titulaire : membres, invitations en attente et accès disponibles (titulaire compris). */
export async function teamOverview(ownerId: string) {
  const [team, sub] = await Promise.all([
    db.team.findUnique({
      where: { ownerId },
      include: {
        members: { orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, email: true, lastSeenAt: true } } } },
        invites: { where: { acceptedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "asc" } },
      },
    }),
    activeSubscription(ownerId),
  ]);
  const seats = INCLUDED_SEATS + (sub?.extraSeats ?? 0);
  const members = team?.members ?? [];
  const invites = team?.invites ?? [];
  return { members, invites, seats, used: 1 + members.length + invites.length };
}

/** Invitations en attente adressées à cet e-mail (bandeau de la vue d'ensemble). */
export function pendingInvitesFor(email: string) {
  return db.teamInvite.findMany({
    where: { email: email.toLowerCase(), acceptedAt: null, expiresAt: { gt: new Date() } },
    include: { team: { select: { owner: { select: { name: true, plan: true, clientProfile: { select: { studioName: true } } } } } } },
    orderBy: { createdAt: "desc" },
  });
}
