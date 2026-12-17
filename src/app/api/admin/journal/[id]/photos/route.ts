import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { processImage, UploadError } from "@/lib/images";
import { removeFile } from "@/lib/storage";

async function admin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

/** Ajout d'une photo à un projet du Journal (une photo par requête). */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/journal/[id]/photos">) {
  if (!(await admin())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await ctx.params;
  if (!(await db.journalProject.findUnique({ where: { id }, select: { id: true } }))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file." }, { status: 400 });
  if (file.size > UPLOAD_LIMITS.imageBytes) return NextResponse.json({ error: `${file.name} is larger than 10 MB.` }, { status: 413 });
  try {
    const img = await processImage(Buffer.from(await file.arrayBuffer()), "journal", { maxSize: 2000, thumbSize: 900 });
    const position = await db.journalPhoto.count({ where: { projectId: id } });
    const photo = await db.journalPhoto.create({ data: { projectId: id, key: img.key, thumbKey: img.thumbKey, width: img.width, height: img.height, position } });
    revalidatePath("/journal");
    return NextResponse.json({ photo }, { status: 201 });
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("[journal]", e);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

/** Suppression (?photo=…) ou passage en couverture (?photo=…&cover=1). */
export async function DELETE(request: Request, ctx: RouteContext<"/api/admin/journal/[id]/photos">) {
  if (!(await admin())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await ctx.params;
  const photoId = new URL(request.url).searchParams.get("photo") ?? "";
  const photo = await db.journalPhoto.findFirst({ where: { id: photoId, projectId: id } });
  if (!photo) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.journalPhoto.delete({ where: { id: photo.id } });
  if (!photo.key.startsWith("/")) await Promise.all([removeFile(photo.key), removeFile(photo.thumbKey)]);
  revalidatePath("/journal");
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/journal/[id]/photos">) {
  if (!(await admin())) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { id } = await ctx.params;
  const photoId = new URL(request.url).searchParams.get("photo") ?? "";
  const all = await db.journalPhoto.findMany({ where: { projectId: id }, orderBy: { position: "asc" }, select: { id: true } });
  if (!all.some((p) => p.id === photoId)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const ids = [photoId, ...all.map((p) => p.id).filter((x) => x !== photoId)];
  await db.$transaction(ids.map((pid, position) => db.journalPhoto.update({ where: { id: pid }, data: { position } })));
  revalidatePath("/journal");
  return NextResponse.json({ ok: true });
}
