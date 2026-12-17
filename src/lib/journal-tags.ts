import { db } from "@/lib/db";
import { LISTED_COMPANY } from "@/lib/access";

/** Professionnels qu'on peut taguer dans un projet du Journal : tous les ateliers en ligne. */
export async function taggableCompanies() {
  const companies = await db.company.findMany({ where: LISTED_COMPANY, orderBy: { name: "asc" }, select: { id: true, name: true, city: true, country: true } });
  return companies.map((c) => ({ id: c.id, name: c.name, detail: [c.city, c.country].filter(Boolean).join(", ") }));
}
