import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { permanentRedirect, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { APPROVED_PHOTO, canSeeMakers, LISTED_COMPANY } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/session";
import { kindLabel } from "@/lib/constants";
import { db } from "@/lib/db";
import { fileUrl } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Blurred } from "@/components/ui/blurred";
import { getT } from "@/i18n/server";

/** Photo de couverture d'un projet réalisé (l'identifiant de l'URL) ; les anciens liens d'articles n'existent plus. */
async function findProject(id: string) {
  const cover = await db.portfolioImage.findFirst({
    where: { id, ...APPROVED_PHOTO, projectName: { not: null }, company: LISTED_COMPANY },
    select: { companyId: true, projectName: true },
  });
  if (!cover) return null;
  const photos = await db.portfolioImage.findMany({
    where: { companyId: cover.companyId, projectName: cover.projectName, ...APPROVED_PHOTO },
    orderBy: { position: "asc" },
    select: { id: true, key: true, thumbKey: true, width: true, height: true, title: true, description: true, architect: true, location: true, year: true },
  });
  const company = await db.company.findUnique({ where: { id: cover.companyId }, select: { name: true, slug: true, kind: true, city: true, country: true } });
  return company ? { name: cover.projectName!, photos, company } : null;
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const tr = await getT();
  const { slug } = await params;
  const p = await findProject(slug);
  return { title: p ? p.name : tr("Journal"), robots: { index: false } };
}

/** Projet réalisé : ouvert aux comptes gratuits, noms de l'atelier et de l'architecte floutés sans offre payante. */
export default async function JournalProjectPage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const p = await findProject(slug);
  if (!p) permanentRedirect("/journal");
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/journal/${slug}`)}`);
  const tr = await getT();
  const access = canSeeMakers(user);

  const first = p.photos.find((x) => x.location || x.year) ?? p.photos[0];
  const architect = p.photos.find((x) => x.architect)?.architect ?? null;
  const descriptions = [...new Set(p.photos.map((x) => x.description).filter((d): d is string => !!d))];
  const where = [p.company.city, p.company.country].filter(Boolean).join(", ");
  const reserved = tr("Reserved for subscribers");

  return (
    <article className="container-x pb-24 pt-10 sm:pt-14">
      <Link href="/journal" className="folio inline-flex items-center gap-1.5 hover:text-ink">
        <ArrowLeft className="size-3.5" /> {tr("Journal")}
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="kicker">{tr("SEFIKH Projects")}</p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">{p.name}</h1>
        <p className="folio mt-3">{[first?.location, first?.year].filter(Boolean).join(" · ") || tr("Project")}</p>
      </header>

      <dl className="mt-8 grid max-w-3xl gap-x-10 gap-y-4 border-y border-ink/70 py-5 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{tr(kindLabel(p.company.kind))}</dt>
          <dd className="mt-1 text-[15px]">
            {access ? (
              <Link href={`/makers/${p.company.slug}`} className="link-underline">{p.company.name}</Link>
            ) : (
              <Blurred length={p.company.name.length} label={reserved} />
            )}
            {where && <span className="text-muted"> · {where}</span>}
          </dd>
        </div>
        {architect && (
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{tr("Architect")}</dt>
            <dd className="mt-1 text-[15px]">{access ? architect : <Blurred length={architect.length} label={reserved} />}</dd>
          </div>
        )}
      </dl>

      {!access && (
        <div className="mt-6 flex max-w-3xl flex-col gap-4 border border-brass/25 bg-brass-light p-5 sm:flex-row sm:items-center">
          <p className="flex flex-1 items-start gap-2 text-[14px] leading-relaxed text-ink-soft">
            <Lock className="mt-0.5 size-4 shrink-0 text-brass" />
            {tr("The names of the workshop and the architect are reserved for subscribers.")}
          </p>
          <ButtonLink href="/subscription" size="sm">{tr("See plans")}</ButtonLink>
        </div>
      )}

      {descriptions.length > 0 && (
        <div className="mt-10 max-w-3xl space-y-4 text-[15.5px] leading-relaxed text-ink-soft">
          {descriptions.map((d) => (
            <p key={d}>{d}</p>
          ))}
        </div>
      )}

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {p.photos.map((ph, i) => (
          <figure key={ph.id} className={i === 0 ? "sm:col-span-2" : undefined}>
            <div className="relative overflow-hidden bg-sand" style={{ aspectRatio: `${ph.width} / ${ph.height}` }}>
              <Image src={fileUrl(i === 0 ? ph.key : (ph.thumbKey ?? ph.key))!} alt={ph.title ?? p.name} fill sizes={i === 0 ? "100vw" : "(min-width:640px) 50vw, 100vw"} className="object-cover" priority={i === 0} />
            </div>
            {ph.title && <figcaption className="folio mt-2">{ph.title}</figcaption>}
          </figure>
        ))}
      </div>
    </article>
  );
}
