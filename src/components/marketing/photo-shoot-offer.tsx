import { Camera } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";

/** Sujet du formulaire de contact présélectionné par le bouton (voir contact-form.tsx). */
export const PHOTO_SHOOT_TOPIC = "Portfolio photo shoot";

/** Service SEFIKH : shooting photo du portfolio d'un maker, sur devis sur mesure. */
export async function PhotoShootOffer({ className }: { className?: string }) {
  const tr = await getT();
  return (
    <section className={cn("flex flex-col gap-5 border border-line bg-sand/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8", className)}>
      <div className="flex gap-4">
        <Camera className="mt-1 size-6 shrink-0 text-brass" aria-hidden />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brass">{tr("Photo shoot")}</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">{tr("Professional photos for your portfolio")}</h2>
          <p className="mt-2 max-w-xl text-sm text-ink-soft">
            {tr("Beautiful pictures make all the difference when creatives discover your work. Our team can organise a photo shoot of your workshop and your pieces, on a custom quote.")}
          </p>
        </div>
      </div>
      <ButtonLink href={`/contact?topic=${encodeURIComponent(PHOTO_SHOOT_TOPIC)}`} variant="secondary" className="shrink-0">
        {tr("Request a quote")}
      </ButtonLink>
    </section>
  );
}
