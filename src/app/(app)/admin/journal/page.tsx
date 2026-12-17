import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { db } from "@/lib/db";
import { LISTED_COMPANY } from "@/lib/access";
import { journalPhotoSrc } from "@/lib/journal";
import { JournalProjectForm } from "@/components/admin/journal-project-form";
import { createJournalProject, moveJournalProject, seedDemoJournal } from "./actions";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Journal"), robots: { index: false } };
}

/** Projets du Journal publiés par l'équipe SEFIKH. */
export default async function AdminJournalPage() {
  const tr = await getT();
  const [projects, companies] = await Promise.all([
    db.journalProject.findMany({ orderBy: [{ position: "asc" }, { createdAt: "desc" }], include: { photos: { orderBy: { position: "asc" }, take: 1 }, _count: { select: { photos: true } } } }),
    db.company.findMany({ where: LISTED_COMPANY, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="display text-3xl">{tr("Journal — SEFIKH Projects")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{tr("The projects shown in the Journal. Free accounts can open them, with the names of the makers and the architect blurred.")}</p>
      </div>

      {projects.length === 0 ? (
        <div className="border border-dashed border-line p-8 text-center text-sm text-muted">
          <p>{tr("No project in the Journal yet.")}</p>
          <form action={seedDemoJournal} className="mt-4">
            <button className="inline-flex h-10 items-center border border-ink px-5 font-mono text-[11.5px] uppercase tracking-[0.06em] hover:bg-ink hover:text-paper">{tr("Add the 3 example projects")}</button>
          </form>
        </div>
      ) : (
        <ul className="divide-y divide-line border border-line bg-paper">
          {projects.map((p, i) => (
            <li key={p.id} className="flex items-center gap-4 p-3">
              <div className="relative size-16 shrink-0 overflow-hidden bg-sand">
                {p.photos[0] && <Image src={journalPhotoSrc(p.photos[0].thumbKey ?? p.photos[0].key)} alt="" fill sizes="64px" className="object-cover" />}
              </div>
              <Link href={`/admin/journal/${p.id}`} className="min-w-0 flex-1 hover:opacity-75">
                <p className="truncate text-[14.5px] font-medium">{p.title}</p>
                <p className="text-[12.5px] text-muted">
                  {[p.location, p.year].filter(Boolean).join(" · ")} · {tr("{count} photo(s)", { count: p._count.photos })} ·{" "}
                  <span className={p.published ? "text-success" : "text-brass"}>{p.published ? tr("Published") : tr("Draft")}</span>
                </p>
              </Link>
              <div className="flex gap-1">
                {(["up", "down"] as const).map((dir) => (
                  <form key={dir} action={moveJournalProject}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="dir" value={dir} />
                    <button disabled={dir === "up" ? i === 0 : i === projects.length - 1} aria-label={dir === "up" ? tr("Move up") : tr("Move down")} className="flex size-8 items-center justify-center border border-line hover:border-ink disabled:opacity-30">
                      {dir === "up" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                    </button>
                  </form>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="border border-line bg-paper p-6">
        <h2 className="text-sm font-semibold">{tr("New project")}</h2>
        <p className="mt-1 text-[12.5px] text-muted">{tr("Fill in the details, then add the photos on the next page and publish.")}</p>
        <div className="mt-5">
          <JournalProjectForm action={createJournalProject} companies={companies} submitLabel={tr("Create and add photos")} />
        </div>
      </section>
    </div>
  );
}
