import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getGroupForUser, groupLink, groupParticipants, isGroupStage, notifyGroup, stageText } from "@/lib/groups";
import { canContactMakers } from "@/lib/messaging";
import { publish } from "@/lib/realtime";
import { rateLimit } from "@/lib/rate-limit";

/** État du groupe : artisans et avancement, 200 derniers messages. Marque ses notifications comme lues. */
export async function GET(_: Request, ctx: RouteContext<"/api/groups/[id]">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const found = await getGroupForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { group, role } = found;

  const messages = await db.groupMessage.findMany({
    where: { groupId: id },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { sender: { select: { name: true, clientProfile: { select: { studioName: true } } } } },
  });
  const companyName = new Map(group.members.map((m) => [m.companyId, m.company.name]));
  const read = await db.notification.updateMany({ where: { userId: me.id, link: groupLink(id), readAt: null }, data: { readAt: new Date() } });
  if (read.count) publish(me.id, { type: "counts" });

  return NextResponse.json({
    role,
    me: { id: me.id, companyId: me.company?.id ?? null },
    canWrite: role === "pro" || (role === "client" && canContactMakers(me)),
    group: { id: group.id, name: group.name, project: { id: group.project.id, title: group.project.title } },
    members: group.members.map((m) => ({ companyId: m.companyId, name: m.company.name, slug: m.company.slug, logoKey: m.company.logoKey, stage: m.stage, stageAt: m.stageAt, validatedAt: m.validatedAt })),
    messages: messages.reverse().map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt,
      mine: m.senderId === me.id,
      // Un artisan signe du nom de son atelier ; le côté client, du nom de son studio (ou du sien).
      author: m.companyId ? (companyName.get(m.companyId) ?? m.sender.name) : m.sender.clientProfile?.studioName || m.sender.name,
      fromMaker: !!m.companyId,
      stage: m.stage,
      validatedAt: m.validatedAt,
    })),
  });
}

/**
 * Actions : { action: "message", body } — tout participant qui peut écrire ;
 *           { action: "stage", stage, body? } — un artisan annonce son avancement (à valider par l'architecte) ;
 *           { action: "validate", messageId } — l'architecte valide l'étape annoncée.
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

  const input = (await request.json().catch(() => ({}))) as { action?: string; body?: string; stage?: string; messageId?: string };
  const body = String(input.body ?? "").trim().slice(0, 5000);
  const people = await groupParticipants(group);
  const everyone = [...people.client, ...people.makers].filter((u) => u !== me.id);
  const now = new Date();
  const senderName = role === "pro" ? group.members.find((m) => m.companyId === me.company?.id)!.company.name : me.clientProfile?.studioName || me.name;

  if (input.action === "message") {
    if (!body) return NextResponse.json({ error: "Message is empty." }, { status: 400 });
    await db.groupMessage.create({ data: { groupId: id, senderId: me.id, companyId: role === "pro" ? me.company!.id : null, body } });
    await db.projectGroup.update({ where: { id }, data: { lastMessageAt: now } });
    await notifyGroup(everyone, id, (tr) => ({ title: tr("New message in the group {name}", { name: group.name }), body: `${senderName} : ${body.slice(0, 120)}` }), { dedupe: true });
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (input.action === "stage") {
    if (role !== "pro" || !me.company) return NextResponse.json({ error: "Only makers can post their progress." }, { status: 403 });
    if (!isGroupStage(input.stage)) return NextResponse.json({ error: "Invalid data." }, { status: 400 });
    const stage = input.stage;
    await db.groupMessage.create({ data: { groupId: id, senderId: me.id, companyId: me.company.id, body, stage } });
    await db.projectGroupMember.update({ where: { groupId_companyId: { groupId: id, companyId: me.company.id } }, data: { stage, stageAt: now, validatedAt: null } });
    await db.projectGroup.update({ where: { id }, data: { lastMessageAt: now } });
    // L'architecte doit valider ; l'équipe SEFIKH est tenue au courant.
    await notifyGroup(people.client, id, (tr) => ({ title: tr("{name}: progress to validate", { name: senderName }), body: `${stageText(tr, stage)} — ${group.name}` }));
    await notifyGroup(people.admins.filter((u) => u !== me.id), id, (tr) => ({ title: tr("Project group {name}: {maker} posted an update", { name: group.name, maker: senderName }), body: stageText(tr, stage) }));
    await notifyGroup(people.makers.filter((u) => u !== me.id), id, (tr) => ({ title: tr("New message in the group {name}", { name: group.name }), body: `${senderName} : ${stageText(tr, stage)}` }), { dedupe: true });
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (input.action === "validate") {
    if (role !== "client") return NextResponse.json({ error: "Only the architect can validate a stage." }, { status: 403 });
    const msg = await db.groupMessage.findFirst({ where: { id: String(input.messageId ?? ""), groupId: id, stage: { not: null } } });
    if (!msg || !msg.companyId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (msg.validatedAt) return NextResponse.json({ ok: true });
    await db.groupMessage.update({ where: { id: msg.id }, data: { validatedAt: now, validatedBy: me.id } });
    // L'avancement de l'artisan n'est validé que si c'est bien sa dernière étape annoncée.
    await db.projectGroupMember.updateMany({ where: { groupId: id, companyId: msg.companyId, stage: msg.stage, stageAt: { lte: msg.createdAt } }, data: { validatedAt: now } });
    await db.projectGroup.update({ where: { id }, data: { lastMessageAt: now } });
    const maker = group.members.find((m) => m.companyId === msg.companyId);
    const stage = msg.stage!;
    if (maker) await notifyGroup([maker.company.userId], id, (tr) => ({ title: tr("{name} validated your progress", { name: senderName }), body: `${stageText(tr, stage)} — ${group.name}` }));
    await notifyGroup(people.admins.filter((u) => u !== me.id), id, (tr) => ({ title: tr("Project group {name}: stage validated", { name: group.name }), body: `${maker?.company.name ?? ""} · ${stageText(tr, stage)}` }));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}
