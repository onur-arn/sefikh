import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { permanentRedirect, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { canSeeMakers } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { journalPhotoSrc } from "@/lib/journal";
import { ButtonLink } from "@/components/ui/button";
import { Blurred } from "@/components/ui/blurred";
import { getT } from "@/i18n/server";

/** Projet publié du Journal ; les anciens liens (articles, réalisations d'artisans) renvoient au Journal. */
function findProject(id: string) {
  return db.journalProject.findFirst({
    where: { id, published: true },
    include: { photos: { orderBy: { position: "asc" } }, company: { select: { slug: true } } },
  });
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const tr = await getT();
  const { slug } = await params;
  const p = await findProject(slug);
  return { title: p ? p.title : tr("Journal"), robots: { index: false } };
}

/** Projet du Journal : ouvert aux comptes gratuits, noms de l'artisan et de l'architecte floutés sans offre payante. */
export default async function JournalProjectPage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const p = await findProject(slug);
  if (!p || p.photos.length === 0) permanentRedirect("/journal");
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/journal/${slug}`)}`);
  const tr = await getT();
  const access = canSeeMakers(user);
  const reserved = tr("Reserved for subscribers");

  return (
    <article className="container-x pb-24 pt-10 sm:pt-14">
      <Link href="/journal" className="folio inline-flex items-center gap-1.5 hover:text-ink">
        <ArrowLeft className="size-3.5" /> {tr("Journal")}
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="kicker">{tr("SEFIKH Projects")}</p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">{p.title}</h1>
        <p className="folio mt-3">{[p.location, p.year].filter(Boolean).join(" · ") || tr("Project")}</p>
      </header>

      {(p.makerName || p.architect) && (
        <dl className="mt-8 grid max-w-3xl gap-x-10 gap-y-4 border-y border-ink/70 py-5 sm:grid-cols-2">
          {p.makerName && (
            <div>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{tr("Makers")}</dt>
              <dd className="mt-1 text-[15px]">
                {!access ? <Blurred length={p.makerName.length} label={reserved} /> : p.company ? <Link href={`/makers/${p.company.slug}`} className="link-underline">{p.makerName}</Link> : p.makerName}
              </dd>
            </div>
          )}
          {p.architect && (
            <div>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{tr("Architect")}</dt>
              <dd className="mt-1 text-[15px]">{access ? p.architect : <Blurred length={p.architect.length} label={reserved} />}</dd>
            </div>
          )}
        </dl>
      )}

      {!access && (p.makerName || p.architect) && (
        <div className="mt-6 flex max-w-3xl flex-col gap-4 border border-brass/25 bg-brass-light p-5 sm:flex-row sm:items-center">
          <p className="flex flex-1 items-start gap-2 text-[14px] leading-relaxed text-ink-soft">
            <Lock className="mt-0.5 size-4 shrink-0 text-brass" />
            {tr("The names of the makers and the architect are reserved for subscribers.")}
          </p>
          <ButtonLink href="/subscription" size="sm">{tr("See plans")}</ButtonLink>
        </div>
      )}

      {p.description && (
        <div className="mt-10 max-w-3xl space-y-4 text-[15.5px] leading-relaxed text-ink-soft">
          {p.description.split(/\n{2,}/).map((d, i) => (
            <p key={i}>{d}</p>
          ))}
        </div>
      )}

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {p.photos.map((ph, i) => (
          <figure key={ph.id}>
            <div className="relative overflow-hidden bg-sand" style={{ aspectRatio: `${ph.width} / ${ph.height}` }}>
              <Image src={journalPhotoSrc(ph.key)} alt={p.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" priority={i === 0} />
            </div>
          </figure>
        ))}
      </div>
    </article>
  );
}
