import { cn } from "@/lib/utils";

const FILLER = "Atelier Lorem Ipsum Studio Dolor Sit Amet Architectes";

/**
 * Nom réservé aux offres payantes : un texte de remplissage flouté, de la longueur du vrai nom.
 * Le vrai nom n'est jamais envoyé au navigateur (il resterait lisible dans le code de la page).
 */
export function Blurred({ length, className, label }: { length: number; className?: string; label: string }) {
  const text = FILLER.slice(0, Math.min(Math.max(length, 6), FILLER.length)).trim();
  return (
    <span aria-label={label} title={label} className={cn("inline-block select-none blur-[5px]", className)}>
      {text}
    </span>
  );
}
