"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

// Photos portrait cadrées en paysage : `pos` place la partie à garder (mains, outil, motif) au centre du cadre.
const SLIDES = [
  { src: "/images/intro/artisan-1-hd.jpg", pos: "50% 30%" },
  // Planche « Appels d'offres » : toute l'image mène à la rubrique du Journal.
  { src: "/images/intro/artisan-2-hd.jpg", pos: "50% 60%", href: "/journal#rfp" },
  { src: "/images/intro/artisan-3-hd.jpg", pos: "50% 45%" },
];
const DELAY_MS = 6000;

/**
 * Ouverture de l'accueil : planches d'architecture en fondu enchaîné, numérotées comme dans un cahier.
 * `caption` (titre du site) s'efface sur la planche « Appels d'offres », qui porte son propre titre.
 */
export function IntroSlideshow({ caption }: { caption: ReactNode }) {
  const tr = useT();
  const [index, setIndex] = useState(0);
  const rfp = !!SLIDES[index].href;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), DELAY_MS);
    return () => clearTimeout(id);
  }, [index]);

  return (
    <>
      {SLIDES.map(({ src, pos }, i) => (
        <Image key={src} src={src} alt="" fill priority={i === 0} sizes="100vw" style={{ objectPosition: pos }} className={cn("object-cover transition-opacity duration-[1500ms] ease-in-out", i === index ? "opacity-100" : "opacity-0")} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-espresso/55 via-espresso/5 to-espresso/70" />
      <div className={cn("container-x absolute inset-x-0 bottom-16 z-10 text-paper transition-opacity duration-700 sm:bottom-10", rfp ? "pointer-events-none opacity-0" : "opacity-100")} aria-hidden={rfp}>
        {caption}
      </div>
      <Link href="/journal#rfp" tabIndex={rfp ? 0 : -1} aria-hidden={!rfp} className={cn("group absolute inset-0 z-[5] transition-opacity duration-700", rfp ? "opacity-100" : "pointer-events-none opacity-0")}>
        <span className="container-x absolute inset-x-0 bottom-16 block text-paper sm:bottom-10">
          <span className="block font-mono text-[11px] uppercase tracking-[0.06em] text-paper/80">{tr("SEFIKH Projects")}</span>
          <span className="display mt-3 block max-w-3xl text-[2.2rem] sm:text-6xl lg:text-[3.4rem]">{tr("Calls for tenders")}</span>
          <span className="mt-4 inline-flex items-center gap-2 border-b border-paper/60 pb-1 font-mono text-[11.5px] uppercase tracking-[0.06em] transition-colors group-hover:border-paper">
            {tr("Submit a call for tenders")} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </span>
      </Link>
      <div className="absolute bottom-6 right-4 z-10 flex items-center gap-3 sm:right-7 lg:right-10">
        <span className="font-mono text-[11px] tracking-[0.05em] text-paper/80">{tr("Pl. {n}/{total}", { n: index + 1, total: SLIDES.length })}</span>
        <div className="flex gap-1">
          {SLIDES.map(({ src }, i) => (
            <button key={src} type="button" onClick={() => setIndex(i)} aria-label={tr("Image {v}", { v: i + 1 })} aria-current={i === index} className="flex h-6 w-7 items-center">
              <span className={cn("h-px w-full transition-colors", i === index ? "bg-paper" : "bg-paper/35")} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
