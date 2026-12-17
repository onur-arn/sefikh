import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { translatorFor } from "@/i18n/server";
import { canContactMakers, clientSideUserIds, getConversationForUser } from "@/lib/messaging";
import { sendEmail } from "@/lib/mail";
import { newMessageTemplate } from "@/lib/mail/templates";
import { notify } from "@/lib/notifications";
import { isOnline, publish, type WireMessage } from "@/lib/realtime";
import { rateLimit } from "@/lib/rate-limit";

/** Le client demande un devis à l'artisan : carte dans la conversation (avec sa note) et notification à l'artisan. */
export async function POST(request: Request, ctx: RouteContext<"/api/conversations/[id]/quote-request">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!me.emailVerifiedAt) return NextResponse.json({ error: "Please confirm your e-mail address to send messages." }, { status: 403 });
  if (!rateLimit(`quote-request:${me.id}`, 10, 60 * 60_000).ok) return NextResponse.json({ error: "You're sending messages too quickly." }, { status: 429 });
  const { id } = await ctx.params;
  const found = await getConversationForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { conv, side } = found;
  if (side !== "client") return NextResponse.json({ error: "Only the client can request a quote." }, { status: 403 });
  if (!canContactMakers(me)) return NextResponse.json({ error: "Upgrade to Pro to contact makers.", code: "LIMIT" }, { status: 402 });

  const { note } = (await request.json().catch(() => ({}))) as { note?: string };
  const body = String(note ?? "").trim().slice(0, 2000);
  const now = new Date();
  const message = await db.message.create({ data: { conversationId: id, senderId: me.id, body, request: "QUOTE_REQUEST" } });
  await db.conversation.update({ where: { id }, data: { lastMessageAt: now, clientLastReadAt: now, clientArchived: false, proArchived: false } });

  const wire: WireMessage = { id: message.id, body, createdAt: message.createdAt, mine: true, senderName: me.name, attachments: [], request: "QUOTE_REQUEST" };
  const colleagues = (await clientSideUserIds(conv.client.id)).filter((u) => u !== me.id);
  publish(conv.company.userId, { type: "message", conversationId: id, message: { ...wire, mine: false } });
  if (colleagues.length) publish(colleagues, { type: "message", conversationId: id, message: { ...wire, colleague: me.name } });
  publish([conv.company.userId, ...colleagues, me.id], { type: "conversations" });

  // Toujours une notification (pas fusionnée avec les messages non lus) et un e-mail si l'artisan n'a pas le site ouvert.
  const maker = await db.user.findUnique({ where: { id: conv.company.userId } });
  if (maker) {
    const tr = translatorFor(maker.locale);
    const from = me.clientProfile?.studioName || me.name;
    const preview = `${tr("Quote request")}${conv.project?.title ? ` — ${conv.project.title}` : ""}${body ? ` : ${body}` : ""}`;
    await notify(maker.id, { type: "MESSAGE", title: tr("{name} asks you for a quote", { name: from }), body: preview.slice(0, 140), link: `/messages?c=${id}` });
    if (maker.notifyByEmail && !(await isOnline(maker.id))) {
      await sendEmail({ to: maker.email, ...newMessageTemplate({ recipientName: maker.name, senderName: from, preview, conversationId: id, subject: conv.subject }, maker.locale) });
    }
  }
  return NextResponse.json({ message: wire }, { status: 201 });
}
