import { NextResponse } from "next/server";
import { z } from "zod";
import { canSeeMakers, LISTED_COMPANY } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { translateText, TranslationUnavailable } from "@/lib/ai";
import { getConversationForUser } from "@/lib/messaging";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { visitorId } from "@/lib/visitor";
import { getLocale } from "@/i18n/server";

const Body = z.object({ kind: z.enum(["company", "portfolio", "message", "journal"]), id: z.string().min(1).max(64) });

/**
 * Traduction d'un contenu publié, vers la langue de l'utilisateur.
 * Le texte est relu en base : l'API ne traduit jamais un texte fourni par l'appelant.
 */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { kind, id } = parsed.data;

  const me = await getCurrentUser();
  const who = me?.id ?? (await visitorId()) ?? (await clientIp());
  if (!rateLimit(`translate:${who}`, 40, 60 * 60_000).ok) return NextResponse.json({ error: "Too many translations. Please try again later." }, { status: 429 });

  let fields: Record<string, string | null | undefined> | null = null;
  // Fiches : mêmes droits que la page du maker (offre payante, ou sa propre fiche).
  const visible = canSeeMakers(me) ? LISTED_COMPANY : me ? { userId: me.id } : null;
  if (kind === "company" && visible) {
    fields = await db.company.findFirst({ where: { id, ...visible }, select: { tagline: true, about: true, productionCapacity: true } });
  } else if (kind === "portfolio" && visible) {
    fields = await db.portfolioImage.findFirst({ where: { id, status: "APPROVED", company: visible }, select: { title: true, description: true } });
  }
  // Projet du Journal : même accès que sa page (tout compte connecté).
  if (kind === "journal" && me) {
    fields = await db.journalProject.findFirst({ where: { id, published: true }, select: { title: true, location: true, description: true } });
  }
  if (kind === "message" && me) {
    const m = await db.message.findUnique({ where: { id }, select: { body: true, conversationId: true } });
    if (m && (await getConversationForUser(me, m.conversationId))) fields = { body: m.body };
  }
  if (!fields) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const target = await getLocale();
  try {
    const entries = await Promise.all(Object.entries(fields).map(async ([k, v]) => [k, v ? await translateText(v, target) : null] as const));
    // Rien n'a changé : le texte était déjà dans la langue demandée.
    const same = entries.every(([k, v]) => (v ?? "").trim() === (fields![k] ?? "").trim());
    return NextResponse.json({ fields: Object.fromEntries(entries), same });
  } catch (e) {
    if (!(e instanceof TranslationUnavailable)) console.error("[translate]", e);
    return NextResponse.json({ error: "Automatic translation is unavailable for now." }, { status: 503 });
  }
}
