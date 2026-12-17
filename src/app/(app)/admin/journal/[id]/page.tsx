import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { LISTED_COMPANY } from "@/lib/access";
import { JournalPhotos } from "@/components/admin/journal-photos";
import { JournalProjectForm } from "@/components/admin/journal-project-form";
import { deleteJournalProject, updateJournalProject } from "../actions";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Journal"), robots: { index: false } };
}

export default async function AdminJournalProjectPage({ params }: PageProps<"/admin/journal/[id]">) {
  const { id } = await params;
  const tr = await getT();
  const [p, companies] = await Promise.all([
    db.journalProject.findUnique({ where: { id }, include: { photos: { orderBy: { position: "asc" } } } }),
    db.company.findMany({ where: LISTED_COMPANY, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/admin/journal" className="folio inline-flex items-center gap-1.5 hover:text-ink">
          <ArrowLeft className="size-3.5" /> {tr("Journal")}
        </Link>
        {p.published && (
          <Link href={`/journal/${p.id}`} target="_blank" className="ml-auto inline-flex items-center gap-1 text-[13px] font-medium text-brass-dark hover:underline">
            {tr("View in the Journal")} <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>
      <h1 className="display text-3xl">{p.title}</h1>

      <section className="border border-line bg-paper p-6">
        <h2 className="text-sm font-semibold">{tr("Photos ({count})", { count: p.photos.length })}</h2>
        <p className="mb-4 mt-1 text-[12.5px] text-muted">{tr("The first photo is the cover shown in the Journal.")}</p>
        <JournalPhotos projectId={p.id} photos={p.photos} />
      </section>

      <section className="border border-line bg-paper p-6">
        <h2 className="mb-5 text-sm font-semibold">{tr("Details")}</h2>
        <JournalProjectForm action={updateJournalProject} values={p} companies={companies} submitLabel={tr("Save")} showPublished />
      </section>

      {/* suppression en deux temps, pour éviter une erreur de clic */}
      <details>
        <summary className="cursor-pointer text-[13px] text-danger underline">{tr("Delete this project")}</summary>
        <form action={deleteJournalProject} className="mt-3 flex items-center gap-3">
          <input type="hidden" name="id" value={p.id} />
          <p className="text-[13px] text-ink-soft">{tr("The project and its photos will be deleted for good.")}</p>
          <button className="h-9 bg-danger px-4 text-[12.5px] font-medium text-paper">{tr("Confirm deletion")}</button>
        </form>
      </details>
    </div>
  );
}
