import Link from "next/link";
import { db } from "@/lib/db";
import { fileUrl } from "@/lib/utils";
import { getT } from "@/i18n/server";
import { kindLabel } from "@/lib/constants";

/** Historique des recherches d'un client (page Recherche sans critère). Les artisans n'en ont pas. */
export async function SearchHistory({ userId }: { userId: string }) {
  const tr = await getT();
  const logs = await db.searchLog.findMany({
    where: { userId, mode: { in: ["TEXT", "IMAGE", "FILTER"] } },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, mode: true, query: true, imageKey: true, createdAt: true },
  });

  // Une ligne par recherche distincte (la plus récente), au plus 15.
  const seen = new Set<string>();
  const items: { key: string; href: string; label: string; imageKey: string | null; date: Date }[] = [];
  for (const l of logs) {
    const entry = toEntry(l, tr);
    if (!entry || seen.has(entry.href)) continue;
    seen.add(entry.href);
    items.push({ key: l.id, ...entry, date: l.createdAt });
    if (items.length >= 15) break;
  }

  return (
    <section className="mt-10 border-t border-ink/70 pt-6">
      <h2 className="display text-3xl">{tr("Your search history")}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{tr("Your searches will appear here.")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {items.map((it) => (
            <li key={it.key}>
              <Link href={it.href} className="flex items-center gap-4 py-3 hover:bg-sand/60">
                {it.imageKey ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fileUrl(it.imageKey)!} alt="" className="size-12 shrink-0 object-cover" />
                ) : null}
                <span className="min-w-0 flex-1 truncate font-display text-xl italic">{it.imageKey && !it.label ? tr("Visual search") : it.label}</span>
                <span className="folio shrink-0">{tr.date(it.date)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function toEntry(l: { id: string; mode: string; query: string | null; imageKey: string | null }, tr: (k: string) => string) {
  if (l.mode === "IMAGE") return l.imageKey ? { href: `/search?image=${l.id}`, label: "", imageKey: l.imageKey } : null;
  if (l.mode === "TEXT") return l.query ? { href: `/search?q=${encodeURIComponent(l.query)}`, label: `“${l.query}”`, imageKey: null } : null;
  // FILTER : clé = JSON [q, near, areas, skills, materials, techniques, sectors, kind?] (voir la page Recherche).
  try {
    const arr = JSON.parse(l.query ?? "") as unknown[];
    const [q, near] = arr as [string | null, string | null];
    const lists = arr.slice(2, 7) as (string[] | undefined)[];
    const kind = typeof arr[7] === "string" ? arr[7] : null;
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (near) params.set("near", near);
    ["areas", "skills", "materials", "techniques", "sectors"].forEach((k, i) => (lists[i] ?? []).forEach((v) => params.append(k, v)));
    if (kind) params.set("kind", kind);
    const words = [q && `“${q}”`, kind && tr(kindLabel(kind, true)), ...lists.flatMap((x) => x ?? []), near].filter(Boolean);
    return words.length ? { href: `/search?${params}`, label: words.join(" · "), imageKey: null } : null;
  } catch {
    return null;
  }
}
