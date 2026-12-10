import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { processImage, UploadError } from "@/lib/images";
import { rateLimit } from "@/lib/rate-limit";
import { newKey, putFile, removeFile } from "@/lib/storage";

/** Dépôt du justificatif d'immatriculation d'un artisan (Kbis, extrait RNE ou avis SIRENE). PDF ou image, fichier privé. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user?.company) return NextResponse.json({ error: "Create your business profile first." }, { status: 403 });
  if (!rateLimit(`legaldoc:${user.id}`, 10, 10 * 60_000).ok) return NextResponse.json({ error: "Too many uploads." }, { status: 429 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file." }, { status: 400 });
  if (file.size > UPLOAD_LIMITS.documentBytes) return NextResponse.json({ error: "File is larger than 15 MB." }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const name = file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "document";
  try {
    let key: string;
    if (file.type.startsWith("image/")) key = (await processImage(buf, "legal", { maxSize: 2600 })).key;
    else if (file.type === "application/pdf" && buf.subarray(0, 4).toString() === "%PDF") key = await putFile(newKey("legal", "pdf"), buf);
    else return NextResponse.json({ error: "Only images and PDF documents are accepted." }, { status: 400 });

    const previous = await db.company.findUnique({ where: { id: user.company.id }, select: { legalDocKey: true } });
    await db.company.update({ where: { id: user.company.id }, data: { legalDocKey: key, legalDocName: name, legalDocAt: new Date() } });
    await removeFile(previous?.legalDocKey);
    return NextResponse.json({ ok: true, name }, { status: 201 });
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
