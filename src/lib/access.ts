import { getPlan, LISTED_PLAN_IDS, type PlanId } from "@/lib/plans";

// Règle d'accès aux makers : sans offre payante, les résultats sont anonymes et le contact impossible.
// L'anonymisation se fait côté serveur : le nom et le slug ne sont jamais envoyés au navigateur.

type Viewer = { role: string; plan: string } | null | undefined;

export function canSeeMakers(user: Viewer) {
  return !!user && (user.role === "ADMIN" || getPlan(user.plan).limits.seeMakers);
}

/** Tendances complètes (/insights) : offres Intelligence / Studio, et toujours les administrateurs. */
export function canSeeMarketInsights(user: Viewer) {
  return !!user && (user.role === "ADMIN" || getPlan(user.plan).limits.marketInsights);
}

/** Filtre Prisma : un maker n'apparaît que s'il est publié, validé par l'équipe et abonné. */
export const LISTED_COMPANY = { published: true, reviewStatus: "APPROVED", user: { plan: { in: LISTED_PLAN_IDS as string[] } } };

/** Filtre Prisma : seules les photos validées par l'équipe sont montrées au public. */
export const APPROVED_PHOTO = { status: "APPROVED" };

/** Recherche (gratuite ou payante) réservée aux adresses e-mail confirmées. */
export function mustConfirmEmail(user: { role: string; emailVerifiedAt: Date | null }) {
  return !user.emailVerifiedAt && user.role !== "ADMIN";
}

export function hasListedPlan(plan: string) {
  return LISTED_PLAN_IDS.includes(plan as PlanId);
}

type Anonymizable = {
  id: string;
  availability?: number[];
  leadTimeMin?: number | null;
  leadTimeMax?: number | null;
  kind: string;
  city: string | null;
  country: string | null;
  verified: boolean;
  featured?: boolean;
  image: { key: string; width: number; height: number; title?: string | null } | null;
  gallery?: string[];
  match?: number;
  reasons?: string[];
  distance?: number | null;
};

/** Ne conserve d'un maker que ce qui ne permet pas de l'identifier. */
export function anonymize(m: Anonymizable, index: number) {
  return {
    id: `anonymous-${index}`,
    anonymous: true as const,
    previewId: m.id,
    availability: m.availability,
    leadTimeMin: m.leadTimeMin,
    leadTimeMax: m.leadTimeMax,
    slug: "",
    name: "",
    tagline: null,
    kind: m.kind,
    city: m.city,
    country: m.country,
    verified: m.verified,
    featured: m.featured,
    image: m.image ? { key: m.image.key, width: m.image.width, height: m.image.height, title: null } : null,
    gallery: m.gallery ?? [],
    match: m.match,
    reasons: m.reasons,
    distance: m.distance,
  };
}
