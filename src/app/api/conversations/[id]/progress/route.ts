import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { canContactMakers, clientSideUserIds, getConversationForUser } from "@/lib/messaging";
import { getProgress, isStage, notifyUsers, progressAudience, setStage, stageText, validateStage, type ProgressKey } from "@/lib/progress";
import { publish, type WireMessage } from "@/lib/realtime";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Avancement dans une discussion individuelle (le même que dans le groupe du projet) :
 * { action: "stage", stage } — l'artisan annonce son étape ; { action: "validate" } — l'architecte la valide.
 * Chaque événement laisse une carte dans la conversation ; l'équipe SEFIKH est avertie.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/conversations/[id]/progress">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!me.emailVerifiedAt) return NextResponse.json({ error: "Please confirm your e-mail address to send messages." }, { status: 403 });
  if (!rateLimit(`progress:${me.id}`, 20, 60_000).ok) return NextResponse.json({ error: "You're sending messages too quickly." }, { status: 429 });
  const { id } = await ctx.params;
  const found = await getConversationForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { conv, side } = found;
  if (!canContactMakers(side === "client" ? me : conv.client)) return NextResponse.json({ error: "Upgrade to Pro to contact makers.", code: "LIMIT" }, { status: 402 });

  const input = (await request.json().catch(() => ({}))) as { action?: string; stage?: string };
  const key: ProgressKey = { companyId: conv.companyId, projectId: conv.projectId, conversationId: conv.id };
  const where = conv.project?.title ?? conv.subject ?? "";
  const clientName = conv.client.clientProfile?.studioName || conv.client.name;
  let stage: string;
  let event: "POSTED" | "VALIDATED";

  if (input.action === "stage") {
    if (side !== "pro") return NextResponse.json({ error: "Only makers can post their progress." }, { status: 403 });
    if (!isStage(input.stage)) return NextResponse.json({ error: "Invalid data." }, { status: 400 });
    stage = input.stage;
    event = "POSTED";
    await setStage(key, input.stage);
  } else if (input.action === "validate") {
    if (side !== "client") return NextResponse.json({ error: "Only the architect can validate a stage." }, { status: 403 });
    const validated = await validateStage(key, me.id);
    if (!validated) return NextResponse.json({ progress: await getProgress(key) });
    stage = validated;
    event = "VALIDATED";
  } else {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Carte dans la conversation (texte neutre, traduite à l'affichage).
  const now = new Date();
  const message = await db.message.create({ data: { conversationId: id, senderId: me.id, body: "", stage, stageEvent: event } });
  await db.conversation.update({
    where: { id },
    data: { lastMessageAt: now, clientArchived: false, proArchived: false, ...(side === "client" ? { clientLastReadAt: now } : { proLastReadAt: now }) },
  });
  const wire: WireMessage = { id: message.id, body: "", createdAt: message.createdAt, mine: true, senderName: me.name, attachments: [], stage, stageEvent: event };
  const clientSide = await clientSideUserIds(conv.client.id);
  const others = side === "pro" ? clientSide : [conv.company.userId];
  const colleagues = side === "client" ? clientSide.filter((u) => u !== me.id) : [];
  publish(others, { type: "message", conversationId: id, message: { ...wire, mine: false } });
  if (colleagues.length) publish(colleagues, { type: "message", conversationId: id, message: { ...wire, colleague: me.name } });
  publish([...others, ...colleagues, me.id], { type: "conversations" });

  const link = `/messages?c=${id}`;
  const { admins } = await progressAudience(conv.client.id);
  if (event === "POSTED") {
    await notifyUsers(clientSide, link, (tr) => ({ title: tr("{name}: progress to validate", { name: conv.company.name }), body: `${stageText(tr, stage)}${where ? ` — ${where}` : ""}` }));
    await notifyUsers(admins.filter((u) => u !== me.id), "/admin/projects", (tr) => ({ title: tr("{maker} posted an update for {client}", { maker: conv.company.name, client: clientName }), body: `${stageText(tr, stage)}${where ? ` — ${where}` : ""}` }));
  } else {
    await notifyUsers([conv.company.userId], link, (tr) => ({ title: tr("{name} validated your progress", { name: clientName }), body: `${stageText(tr, stage)}${where ? ` — ${where}` : ""}` }));
    await notifyUsers(admins.filter((u) => u !== me.id), "/admin/projects", (tr) => ({ title: tr("{client} validated a stage of {maker}", { client: clientName, maker: conv.company.name }), body: stageText(tr, stage) }));
  }

  return NextResponse.json({ progress: await getProgress(key), message: wire }, { status: 201 });
}
