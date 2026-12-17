import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { canContactMakers, getConversationForUser, markConversationRead, otherUserId } from "@/lib/messaging";
import { isOnline } from "@/lib/realtime";
import { getPlan, limitsFor } from "@/lib/plans";
import { QUOTE_SELECT, wireQuote } from "@/lib/quotes-server";
import { getProgress, quoteSummary } from "@/lib/progress";

/** Détail d'une conversation + messages. `?after=<ISO>` pour ne récupérer que les nouveaux (polling). */
export async function GET(request: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canContactMakers(me)) return NextResponse.json({ error: "Upgrade to Pro to contact makers.", code: "LIMIT" }, { status: 402 });
  const { id } = await ctx.params;
  const found = await getConversationForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { conv, side } = found;

  const after = new URL(request.url).searchParams.get("after");
  const messages = await db.message.findMany({
    where: { conversationId: id, ...(after ? { createdAt: { gt: new Date(after) } } : {}) },
    orderBy: { createdAt: "asc" },
    take: after ? undefined : 200,
    include: { attachments: true, sender: { select: { id: true, name: true } }, quote: QUOTE_SELECT },
  });

  // Accusé de lecture
  const last = messages.at(-1);
  if (last && last.senderId !== me.id) await markConversationRead(me, conv, side);

  const otherReadAt = side === "client" ? conv.proLastReadAt : conv.clientLastReadAt;
  const otherId = otherUserId(conv, side);
  // Les coordonnées d'un atelier ne sont jamais transmises aux clients (seulement à l'équipe SEFIKH).
  const showContact = side === "pro" || me.role === "ADMIN";
  // Avancement de l'artisan (sur le projet de la conversation, sinon sur la conversation) et état des devis.
  const [progress, quotes] = after
    ? [undefined, undefined]
    : await Promise.all([
        getProgress({ companyId: conv.companyId, projectId: conv.projectId, conversationId: conv.id }),
        db.quote.findMany({ where: { conversationId: id, status: { not: "DRAFT" } }, select: { status: true, issuerSignedAt: true } }),
      ]);

  return NextResponse.json({
    conversation: after
      ? undefined
      : {
          id: conv.id,
          side,
          subject: conv.subject,
          archived: side === "client" ? conv.clientArchived : conv.proArchived,
          project: conv.project,
          progress,
          quotes: quotes ? quoteSummary(quotes) : undefined,
          other:
            side === "client"
              ? { userId: otherId, name: conv.company.name, avatarKey: conv.company.logoKey, href: `/makers/${conv.company.slug}`, location: [conv.company.city, conv.company.country].filter(Boolean).join(", "), email: showContact ? conv.company.publicEmail : null, phone: showContact ? conv.company.phone : null, role: "Maker" }
              : { userId: otherId, name: conv.client.clientProfile?.studioName || conv.client.name, contactName: conv.client.name, avatarKey: conv.client.avatarKey, href: null, location: [conv.client.clientProfile?.city, conv.client.clientProfile?.country].filter(Boolean).join(", "), email: conv.client.email, phone: null, role: conv.client.clientProfile?.clientType ?? "Creative" },
        },
    otherReadAt,
    otherOnline: await isOnline(otherId),
    messages: messages.map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt,
      // Côté client, un message d'un collègue de l'équipe est aussi « de notre côté ».
      mine: side === "client" ? m.senderId !== conv.company.userId : m.senderId === me.id,
      colleague: side === "client" && m.senderId !== conv.company.userId && m.senderId !== me.id ? m.sender.name : null,
      senderName: m.sender.name,
      attachments: m.attachments.map((a) => ({ id: a.id, name: a.name, mime: a.mime, size: a.size, url: `/files/${a.key}`, width: a.width, height: a.height })),
      quote: wireQuote(m, conv.company.userId),
      stage: m.stage,
      stageEvent: m.stageEvent,
      request: m.request,
    })),
  });
}

/** Archiver / désarchiver. */
export async function PATCH(request: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const found = await getConversationForUser(me, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { archived } = (await request.json().catch(() => ({}))) as { archived?: boolean };
  await db.conversation.update({ where: { id }, data: found.side === "client" ? { clientArchived: !!archived } : { proArchived: !!archived } });
  return NextResponse.json({ ok: true });
}
