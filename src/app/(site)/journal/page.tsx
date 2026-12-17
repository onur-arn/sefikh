import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { canSeeMakers } from "@/lib/access";
import { journalPhotoSrc } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getT } from "@/i18n/server";
import { Blurred } from "@/components/ui/blurred";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Journal"), description: tr("What the creative industry is searching for, in real time on SEFIKH.") };
}

/** Projets du Journal publiés par l'équipe SEFIKH (administration → Journal), dans l'ordre choisi. */
async function journalProjects() {
  return db.journalProject.findMany({
    where: { published: true, photos: { some: {} } },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    take: 30,
    include: { photos: { orderBy: { position: "asc" }, take: 1 } },
  });
}

/** Journal (v2) : SEFIKH Projects — projets réalisés et appels d'offres. Les articles « Stories of materials » sont retirés. */
export default async function JournalPage() {
  const tr = await getT();
  const [projects, user] = await Promise.all([journalProjects(), getCurrentUser()]);
  const access = canSeeMakers(user);

  return (
    <div className="container-x pb-24 pt-12 sm:pt-16">
      <header className="mx-auto max-w-4xl text-center">
        {/* deux lignes sur ordinateur : largeur et taille calées, coupure équilibrée */}
        <h1 className="display mx-auto max-w-[50rem] text-balance text-2xl sm:text-[1.6rem] sm:leading-snug">{tr("What the creative industry is searching for, in real time on SEFIKH.")}</h1>
        {/* la phrase, en citation sous le titre */}
        <p className="mx-auto mt-5 max-w-2xl text-balance font-display text-[1.05rem] italic leading-relaxed text-ink-soft sm:text-lg">« {tr("A project carried out with the platform's artisans deserves to be told. Contact us to feature your work in the Journal section and share it with the whole SEFIKH community.")} »</p>
      </header>

      <section className="mt-16 border-t border-ink/70 pt-8">
        <h2 className="kicker self-start">{tr("SEFIKH Projects")}</h2>
        {/* même présentation que l'encadré « Appels d'offres » */}
        <div className="mt-5 border border-brass/25 bg-brass-light p-8 sm:p-10">
          <p className="max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{tr("A project carried out with the platform's artisans deserves to be told. Contact us to feature your work in the Journal section and share it with the whole SEFIKH community.")}</p>
          <ButtonLink href="/contact" size="lg" className="mt-6">
            {tr("Share your project? Contact us")} <ArrowRight className="size-3.5" />
          </ButtonLink>
        </div>

        <div className="mt-10">
          {projects.length === 0 ? (
            <p className="mt-5 border border-dashed border-line p-10 text-center text-[14px] text-muted">{tr("The first projects realised through SEFIKH will be published here.")}</p>
          ) : (
            <div className="mt-6 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => {
                const cover = p.photos[0]!;
                const names = [p.makerName, p.architect].filter((x): x is string => !!x);
                return (
                  <Link key={p.id} href={`/journal/${p.id}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                      <Image src={journalPhotoSrc(cover.thumbKey ?? cover.key)} alt={p.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-[900ms] group-hover:scale-[1.03]" />
                    </div>
                    <div className="mt-3 border-t border-ink/70 pt-2.5">
                      <p className="folio">{[p.location, p.year].filter(Boolean).join(" · ") || tr("Project")}</p>
                      <h4 className="display mt-1 text-xl transition-colors group-hover:text-brass">{p.title}</h4>
                      {names.length > 0 && (
                        <p className="mt-1 text-[13px] text-muted">
                          {access ? names.join(" · ") : names.map((n, i) => <span key={i}>{i > 0 && " · "}<Blurred length={n.length} label={tr("Reserved for subscribers")} /></span>)}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* ancre de la planche « Appels d'offres » de l'accueil */}
        <div id="rfp" className="mt-16 scroll-mt-28">
          <h3 className="kicker self-start">{tr("Requests for proposal (RFP)")}</h3>
          <div className="mt-5 border border-brass/25 bg-brass-light p-8 sm:p-10">
            <p className="max-w-xl text-[14.5px] leading-relaxed text-ink-soft">{tr("Have a project to carry out? Create your call for tenders and contact us through the platform or by e-mail.")}</p>
            <ButtonLink href="/contact" size="lg" className="mt-6">
              {tr("Have a project to submit? Contact us")} <ArrowRight className="size-3.5" />
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
