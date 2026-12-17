"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { DEMO_JOURNAL_PROJECTS } from "@/lib/journal";
import { removeFile } from "@/lib/storage";

type State = { error?: string; ok?: boolean } | null;

function fields(formData: FormData) {
  const text = (k: string, max = 160) => String(formData.get(k) ?? "").trim().slice(0, max) || null;
  const year = Number(formData.get("year"));
  return {
    title: text("title", 160) ?? "",
    location: text("location"),
    year: Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : null,
    description: text("description", 4000),
    makerName: text("makerName"),
    architect: text("architect"),
    companyId: text("companyId", 40),
    published: formData.get("published") === "on",
  };
}

function refresh(id?: string) {
  revalidatePath("/journal");
  revalidatePath("/admin/journal");
  if (id) revalidatePath(`/admin/journal/${id}`);
}

/** Nouveau projet (sans photos) : on passe ensuite à sa page pour ajouter les photos. */
export async function createJournalProject(_: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const data = fields(formData);
  if (!data.title) return { error: "Give the project a title." };
  const count = await db.journalProject.count();
  const p = await db.journalProject.create({ data: { ...data, published: false, position: -count } });
  refresh();
  redirect(`/admin/journal/${p.id}`);
}

export async function updateJournalProject(_: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const data = fields(formData);
  if (!data.title) return { error: "Give the project a title." };
  if (data.published && !(await db.journalPhoto.count({ where: { projectId: id } }))) return { error: "Add at least one photo before publishing." };
  await db.journalProject.update({ where: { id }, data });
  refresh(id);
  return { ok: true };
}

export async function deleteJournalProject(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const photos = await db.journalPhoto.findMany({ where: { projectId: id } });
  await db.journalProject.delete({ where: { id } });
  for (const ph of photos) if (!ph.key.startsWith("/")) await Promise.all([removeFile(ph.key), removeFile(ph.thumbKey)]);
  refresh();
  redirect("/admin/journal");
}

/** Monte ou descend un projet dans l'ordre d'affichage du Journal. */
export async function moveJournalProject(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const dir = formData.get("dir") === "up" ? -1 : 1;
  const all = await db.journalProject.findMany({ orderBy: [{ position: "asc" }, { createdAt: "desc" }], select: { id: true } });
  const ids = all.map((p) => p.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  await db.$transaction(ids.map((pid, position) => db.journalProject.update({ where: { id: pid }, data: { position } })));
  refresh();
}

/** Les 3 projets d'exemple (images fournies avec le site). */
export async function seedDemoJournal() {
  await requireAdmin();
  for (const [i, p] of DEMO_JOURNAL_PROJECTS.entries()) {
    if (await db.journalProject.findFirst({ where: { title: p.title } })) continue;
    await db.journalProject.create({
      data: { title: p.title, location: p.location, year: p.year, makerName: p.makerName, architect: p.architect, description: p.description, published: true, position: i, photos: { create: p.photos.map((ph, position) => ({ ...ph, position })) } },
    });
  }
  refresh();
}
