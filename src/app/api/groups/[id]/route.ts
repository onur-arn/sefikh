import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getGroupForUser, groupLink, groupParticipants } from "@/lib/groups";
import { canContactMakers } from "@/lib/messaging";
import { isStage, notifyUsers, quoteSummary, setStage, stageText, validateStage } from "@/lib/progress";
import { publish } from "@/lib/realtime";
import { rateLimit } from "@/lib/rate-limit";

/** État du groupe : artisans, leur avancement et leurs devis sur le projet, 200 derniers messages. */
export async function GET(_: Request, ctx: RouteContext<"/api/groups/[id]">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const found = await getGroupForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { group, role } = found;
  const companyIds = group.members.map((m) => m.companyId);

  const [messages, progress, quotes] = await Promise.all([
    db.groupMessage.findMany({
      where: { groupId: id },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { sender: { select: { name: true, clientProfile: { select: { studioName: true } } } } },
    }),
    db.makerProgress.findMany({ where: { projectId: group.project.id, companyId: { in: companyIds } } }),
    db.quote.findMany({ where: { companyId: { in: companyIds }, status: { not: "DRAFT" }, conversation: { projectId: group.project.id } }, select: { companyId: true, status: true, issuerSignedAt: true } }),
  ]);
  const companyName = new Map(group.members.map((m) => [m.companyId, m.company.name]));
  const progressOf = new Map(progress.map((p) => [p.companyId, p]));
  // Dernière carte d'étape de chaque artisan : c'est elle qui porte le bouton « Valider ».
  const latestCard = new Map<string, string>();
  for (const m of messages) if (m.stage && m.companyId && !latestCard.has(m.companyId)) latestCard.set(m.companyId, m.id);

  const read = await db.notification.updateMany({ where: { userId: me.id, link: groupLink(id), readAt: null }, data: { readAt: new Date() } });
  if (read.count) publish(me.id, { type: "counts" });

  return NextResponse.json({
    role,
    me: { id: me.id, companyId: me.company?.id ?? null },
    canWrite: role === "pro" || (role === "client" && canContactMakers(me)),
    group: { id: group.id, name: group.name, project: { id: group.project.id, title: group.project.title } },
    members: group.members.map((m) => {
      const p = progressOf.get(m.companyId);
      return { companyId: m.companyId, name: m.company.name, slug: m.company.slug, stage: p?.stage ?? null, stageAt: p?.stageAt ?? null, validatedAt: p?.validatedAt ?? null, quotes: quoteSummary(quotes.filter((q) => q.companyId === m.companyId)) };
    }),
    messages: messages.reverse().map((m) => {
      const p = m.companyId ? progressOf.get(m.companyId) : undefined;
      const isLatest = !!m.companyId && latestCard.get(m.companyId) === m.id;
      // Carte : validée (ici ou depuis la discussion individuelle), à valider (la plus récente), ou remplacée par une étape suivante.
      const cardState = !m.stage ? null : m.validatedAt || (isLatest && p?.stage === m.stage && p.validatedAt) ? "validated" : isLatest && p?.stage === m.stage ? "pending" : "superseded";
      return {
        id: m.id,
        body: m.body,
        createdAt: m.createdAt,
        mine: m.senderId === me.id,
        // Un artisan signe du nom de son atelier ; le côté client, du nom de son studio (ou du sien).
        author: m.companyId ? (companyName.get(m.companyId) ?? m.sender.name) : m.sender.clientProfile?.studioName || m.sender.name,
        fromMaker: !!m.companyId,
        companyId: m.companyId,
        stage: m.stage,
        cardState,
      };
    }),
  });
}

/**
 * Actions : { action: "message", body } — tout participant qui peut écrire ;
 *           { action: "stage", stage, body? } — un artisan annonce son avancement (à valider par l'architecte) ;
 *           { action: "validate", companyId } — l'architecte valide l'étape en cours de cet artisan.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/groups/[id]">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!me.emailVerifiedAt) return NextResponse.json({ error: "Please confirm your e-mail address to send messages." }, { status: 403 });
  if (!rateLimit(`group:${me.id}`, 30, 60_000).ok) return NextResponse.json({ error: "You're sending messages too quickly." }, { status: 429 });
  const { id } = await ctx.params;
  const found = await getGroupForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { group, role } = found;
  if (role === "admin") return NextResponse.json({ error: "The SEFIKH team follows this group in read-only mode." }, { status: 403 });
  if (role === "client" && !canContactMakers(me)) return NextResponse.json({ error: "Upgrade to Pro to contact makers.", code: "LIMIT" }, { status: 402 });

  const input = (await request.json().catch(() => ({}))) as { action?: string; body?: string; stage?: string; companyId?: string };
  const body = String(input.body ?? "").trim().slice(0, 5000);
  const people = await groupParticipants(group);
  const link = groupLink(id);
  const now = new Date();
  const senderName = role === "pro" ? group.members.find((m) => m.companyId === me.company?.id)!.company.name : me.clientProfile?.studioName || me.name;

  if (input.action === "message") {
    if (!body) return NextResponse.json({ error: "Message is empty." }, { status: 400 });
    await db.groupMessage.create({ data: { groupId: id, senderId: me.id, companyId: role === "pro" ? me.company!.id : null, body } });
    await db.projectGroup.update({ where: { id }, data: { lastMessageAt: now } });
    const others = [...people.client, ...people.makers].filter((u) => u !== me.id);
    await notifyUsers(others, link, (tr) => ({ title: tr("New message in the group {name}", { name: group.name }), body: `${senderName} : ${body.slice(0, 120)}` }), { dedupe: true });
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (input.action === "stage") {
    if (role !== "pro" || !me.company) return NextResponse.json({ error: "Only makers can post their progress." }, { status: 403 });
    if (!isStage(input.stage)) return NextResponse.json({ error: "Invalid data." }, { status: 400 });
    const stage = input.stage;
    await setStage({ companyId: me.company.id, projectId: group.project.id }, stage);
    await db.groupMessage.create({ data: { groupId: id, senderId: me.id, companyId: me.company.id, body, stage } });
    await db.projectGroup.update({ where: { id }, data: { lastMessageAt: now } });
    // L'architecte doit valider ; l'équipe SEFIKH est tenue au courant.
    await notifyUsers(people.client, link, (tr) => ({ title: tr("{name}: progress to validate", { name: senderName }), body: `${stageText(tr, stage)} — ${group.name}` }));
    await notifyUsers(people.admins.filter((u) => u !== me.id), link, (tr) => ({ title: tr("Project group {name}: {maker} posted an update", { name: group.name, maker: senderName }), body: stageText(tr, stage) }));
    await notifyUsers(people.makers.filter((u) => u !== me.id), link, (tr) => ({ title: tr("New message in the group {name}", { name: group.name }), body: `${senderName} : ${stageText(tr, stage)}` }), { dedupe: true });
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (input.action === "validate") {
    if (role !== "client") return NextResponse.json({ error: "Only the architect can validate a stage." }, { status: 403 });
    const maker = group.members.find((m) => m.companyId === input.companyId);
    if (!maker) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const stage = await validateStage({ companyId: maker.companyId, projectId: group.project.id }, me.id);
    if (!stage) return NextResponse.json({ ok: true });
    const card = await db.groupMessage.findFirst({ where: { groupId: id, companyId: maker.companyId, stage }, orderBy: { createdAt: "desc" } });
    if (card) await db.groupMessage.update({ where: { id: card.id }, data: { validatedAt: now, validatedBy: me.id } });
    await db.projectGroup.update({ where: { id }, data: { lastMessageAt: now } });
    await notifyUsers([maker.company.userId], link, (tr) => ({ title: tr("{name} validated your progress", { name: senderName }), body: `${stageText(tr, stage)} — ${group.name}` }));
    await notifyUsers(people.admins.filter((u) => u !== me.id), link, (tr) => ({ title: tr("Project group {name}: stage validated", { name: group.name }), body: `${maker.company.name} · ${stageText(tr, stage)}` }));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}
