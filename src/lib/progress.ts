import "server-only";
import { db } from "@/lib/db";
import { translatorFor } from "@/i18n/server";
import { clientSideUserIds } from "@/lib/messaging";
import { notify } from "@/lib/notifications";
import { publish } from "@/lib/realtime";

// Avancement d'un artisan : une seule information par (artisan, projet), ou par conversation quand elle n'a pas de projet.
// Il est annoncé et validé indifféremment depuis la discussion individuelle ou depuis le groupe du projet.

export const STAGES = ["STARTED", "IN_PROGRESS", "DONE"] as const;
export type Stage = (typeof STAGES)[number];
export const isStage = (s: unknown): s is Stage => STAGES.includes(s as Stage);

/** Libellé d'une étape (mêmes textes que stageLabel() dans src/components/messages/progress.tsx). */
export function stageText(tr: (k: string) => string, stage: string) {
  return stage === "STARTED" ? tr("OK, I'm working on the project") : stage === "IN_PROGRESS" ? tr("I'm currently making the project") : tr("My part of the project is finished");
}

export type ProgressKey = { companyId: string; projectId: string | null; conversationId?: string | null };
export type ProgressWire = { stage: string; stageAt: Date; validatedAt: Date | null } | null;

function where(key: ProgressKey) {
  return key.projectId ? { companyId: key.companyId, projectId: key.projectId } : { conversationId: key.conversationId ?? "-" };
}

export async function getProgress(key: ProgressKey): Promise<ProgressWire> {
  const p = await db.makerProgress.findFirst({ where: where(key), select: { stage: true, stageAt: true, validatedAt: true } });
  return p;
}

/** L'artisan annonce une étape : elle remplace la précédente et attend la validation de l'architecte. */
export async function setStage(key: ProgressKey, stage: Stage) {
  const now = new Date();
  const existing = await db.makerProgress.findFirst({ where: where(key), select: { id: true } });
  if (existing) return db.makerProgress.update({ where: { id: existing.id }, data: { stage, stageAt: now, validatedAt: null, validatedBy: null } });
  return db.makerProgress.create({ data: { companyId: key.companyId, projectId: key.projectId, conversationId: key.projectId ? null : key.conversationId, stage, stageAt: now } });
}

/** L'architecte valide l'étape en cours. Renvoie l'étape validée, ou null s'il n'y avait rien à valider. */
export async function validateStage(key: ProgressKey, userId: string) {
  const p = await db.makerProgress.findFirst({ where: where(key) });
  if (!p || p.validatedAt) return null;
  await db.makerProgress.update({ where: { id: p.id }, data: { validatedAt: new Date(), validatedBy: userId } });
  return p.stage;
}

/** Côté client d'un projet ou d'une conversation (titulaire + équipe), et tous les admins. */
export async function progressAudience(clientId: string) {
  const [client, admins] = await Promise.all([clientSideUserIds(clientId), db.user.findMany({ where: { role: "ADMIN" }, select: { id: true } })]);
  return { client, admins: admins.map((a) => a.id) };
}

/** Notification dans le site, rédigée dans la langue de chaque destinataire. */
export async function notifyUsers(userIds: string[], link: string, build: (tr: ReturnType<typeof translatorFor>) => { title: string; body?: string }, opts: { dedupe?: boolean } = {}) {
  const users = await db.user.findMany({ where: { id: { in: [...new Set(userIds)] } }, select: { id: true, locale: true } });
  for (const u of users) {
    if (opts.dedupe && (await db.notification.findFirst({ where: { userId: u.id, link, readAt: null } }))) continue;
    await notify(u.id, { type: "MESSAGE", link, ...build(translatorFor(u.locale)) });
  }
  publish(users.map((u) => u.id), { type: "conversations" });
}

/** État des devis entre un client et un artisan (tous projets de la conversation confondus). */
export function quoteSummary(quotes: { status: string; issuerSignedAt: Date | null }[]) {
  return {
    signed: quotes.filter((q) => q.status === "ACCEPTED" && q.issuerSignedAt).length,
    accepted: quotes.filter((q) => q.status === "ACCEPTED" && !q.issuerSignedAt).length,
    pending: quotes.filter((q) => q.status === "SENT").length,
  };
}
