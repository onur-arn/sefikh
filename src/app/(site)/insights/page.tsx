import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Lock, TrendingUp } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { canSeeMarketInsights } from "@/lib/access";
import { currentQuarter, emergingTerms, lastDays, marketKpis, monthlySeries, mostDiscovered, profileStats, topTerms, type Range } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { BarList, TrendChart } from "@/components/charts/charts";
import { ButtonLink } from "@/components/ui/button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("Trends & Insights"),
  description: tr("SEFIKH market data: a live view of what the creative industries are looking for — searched skills, materials, techniques and locations."),
};
}

const PERIODS: Record<string, { label: string; range: () => Range }> = {
  quarter: { label: "This quarter", range: currentQuarter },
  "30d": { label: "Last 30 days", range: () => lastDays(30) },
  "12m": { label: "Last 12 months", range: () => lastDays(365) },
};

export default async function InsightsPage({ searchParams }: PageProps<"/insights">) {
  const tr = await getT();
  const { period: p } = await searchParams;
  const period = typeof p === "string" && PERIODS[p] ? p : "quarter";
  const range = PERIODS[period]!.range();
  const user = await getCurrentUser();
  const full = canSeeMarketInsights(user);

  const company = user?.role === "PRO" ? await db.company.findUnique({ where: { userId: user.id }, select: { id: true, userId: true, name: true } }) : null;

  const [kpis, terms, series, discovered, emerging, impressions, views, mine] = await Promise.all([
    marketKpis(range),
    topTerms(range),
    monthlySeries(12),
    mostDiscovered(range),
    emergingTerms(),
    db.searchImpression.count({ where: { createdAt: { gte: range.from, lte: range.to } } }),
    db.profileView.count({ where: { createdAt: { gte: range.from, lte: range.to }, source: { in: ["SEARCH", "IMAGE"] } } }),
    company ? profileStats(company, range) : null,
  ]);
  // Taux de clic : fiches ouvertes depuis les résultats / apparitions dans les résultats (tous les artisans).
  const clickRate = impressions ? Math.round((views / impressions) * 1000) / 10 : 0;
  // Demandes de mise en relation pour 100 fiches consultées depuis une recherche.
  const contactRate = kpis.matches ? Math.round((kpis.connections / kpis.matches) * 1000) / 10 : 0;

  // Libellés traduits côté serveur (les listes sont affichées par un composant client).
  const named = (items: { name: string; count: number }[]) => items.map((i) => ({ ...i, name: tr(i.name) }));
  const modeCounts = { description: (terms.byMode.TEXT ?? 0) + (terms.byMode.PROJECT ?? 0), filter: terms.byMode.FILTER ?? 0, image: terms.byMode.IMAGE ?? 0 };
  const modes = [
    { name: tr("Project description"), count: modeCounts.description },
    { name: tr("Know-how & materials"), count: modeCounts.filter },
    { name: tr("Image"), count: modeCounts.image },
  ].sort((a, b) => b.count - a.count);
  const lock = full ? undefined : 1; // version gratuite : seule la première ligne reste lisible

  return (
    <div className="pb-24">
      <section className="relative isolate overflow-hidden py-16 sm:py-20">
        {/* Marbre veiné bordeaux en fond, voile clair pour garder le texte lisible. */}
        <Image src="/images/insights-marble.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-paper/55" />
        <div className="container-x relative text-center">
          <p className="display text-6xl tracking-[0.18em] sm:text-7xl">{tr("SEFIKH")}</p>
          <p className="mt-2 font-display text-2xl italic text-ink-soft">{tr("Search Engine For Interior Know-How")}</p>
          <p className="mx-auto mt-8 max-w-xl text-sm text-ink">{tr("A live, anonymised view of what architects, designers and hoteliers are looking for — generated automatically from activity on the platform.")}</p>
        </div>
      </section>

      <div className="container-x mt-12">
        <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="display text-4xl">{tr("SEFIKH market data")}</h1>
            <p className="mt-1 text-sm text-muted">
              {tr("Traffic from {from} to {to}", { from: tr.date(range.from), to: tr.date(range.to) })}
            </p>
          </div>
          <div className="flex gap-1 rounded-sm bg-sand p-1">
            {Object.entries(PERIODS).map(([k, v]) => (
              <Link key={k} href={`/insights?period=${k}`} scroll={false} className={cn("rounded-sm px-4 py-1.5 text-[13px]", period === k ? "bg-paper font-medium shadow-sm" : "text-muted hover:text-ink")}>
                {tr(v.label)}
              </Link>
            ))}
          </div>
        </div>

        {/* ── Votre profil (artisan connecté) ─────────────────── */}
        {mine && (
          <section className="mt-12 border border-brass/30 bg-brass-light/40 p-6 sm:p-8">
            <p className="kicker">{tr("Your profile")}</p>
            <h2 className="display mt-2 text-3xl">{company!.name}</h2>
            <p className="mt-1 text-sm text-muted">{tr("Only your own profile, over the selected period. Visible to you alone.")}</p>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                [tr.number(mine.impressions), tr("Appearances in search results"), tr("Times your profile was shown in the results of a search.")],
                [tr.number(mine.views), tr("Visits to your profile"), tr("Times your profile page was opened, from a search or a link.")],
                [tr.number(mine.requests), tr("Contact requests received"), tr("Conversations opened by a client with you.")],
                [`${mine.responseRate}%`, tr("Response rate"), tr("Share of those requests you replied to at least once ({replied} of {requests}).", { replied: tr.number(mine.replied), requests: tr.number(mine.requests) })],
              ].map(([v, l, d]) => (
                <div key={l} className="border border-line bg-paper p-5">
                  <p className="display text-4xl">{v}</p>
                  <p className="mt-1 text-[13px] font-medium">{l}</p>
                  <p className="mt-1 text-[12px] text-muted">{d}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[12px] text-muted">{tr("Click rate: {rate}% of your appearances in the results led to a visit of your profile.", { rate: mine.clickRate })}</p>
          </section>
        )}

        {/* ── Le marché global ─────────────────────────────── */}
        <section className="mt-12">
          <p className="kicker">{tr("The overall market")}</p>
          <p className="mt-2 max-w-2xl text-sm text-muted">{tr("Aggregated, anonymised data from the whole platform: searches, demand and supply. It does not concern a particular profile.")}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              [kpis.searches, tr("Searches"), tr("All searches made on SEFIKH over the period.")],
              [kpis.activePros, tr("Makers on SEFIKH"), tr("Published profiles of subscribed makers, today.")],
              [kpis.matches, tr("Profiles opened from a search"), tr("Visits to a maker's profile coming from a search result.")],
              [kpis.connections, tr("Contact requests"), tr("Conversations opened by clients with makers over the period.")],
            ].map(([n, l, d]) => (
              <div key={l as string} className="rounded-3xl bg-brass p-6 text-paper">
                <p className="display text-5xl">{tr.number(n as number)}</p>
                <p className="mt-1 text-[13px] text-paper/80">{l as string}</p>
                <p className="mt-1 text-[11.5px] text-paper/60">{d as string}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Activité de recherche — public */}
        <section className="mt-16">
          <h2 className="display text-3xl">{tr("Search activity")}</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="rounded-3xl border border-line bg-paper p-6">
              <p className="text-sm font-medium">{tr("Searches per month")}</p>
              <p className="text-[12px] text-muted">{tr("Last 12 months · All search modes")}</p>
              <div className="mt-4">
                <TrendChart data={series} dataKey="searches" unit={tr("searches")} />
              </div>
            </div>
            <div className="grid gap-4">
              <div className="rounded-3xl border border-line bg-paper p-6">
                <p className="display text-4xl">{tr.number(kpis.searches)}</p>
                <p className="text-[13px] text-muted">{tr("Total searches")}</p>
                <p className="display mt-4 text-4xl">{tr.number(kpis.uniqueSearchers)}</p>
                <p className="text-[13px] text-muted">{tr("Unique users ·")}{" "}{kpis.uniqueSearchers ? tr.number(Math.round((kpis.searches / kpis.uniqueSearchers) * 10) / 10) : 0} {" "}{tr("searches each on average")}</p>
              </div>
              <div className="rounded-3xl border border-line bg-paper p-6">
                <p className="mb-3 text-sm font-medium">{tr("Search modes")}</p>
                <BarList items={modes} />
              </div>
            </div>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Panel title={tr("Most searched materials")}>
              <BarList items={named(terms.materials)} />
            </Panel>
            <Panel title={tr("Most searched techniques")}>
              <BarList items={named(terms.techniques)} />
            </Panel>
          </div>
        </section>

        {/* Sections détaillées : titres toujours visibles ; en version gratuite, seule la première ligne de chaque liste est lisible. */}
        <section className="mt-16">
          <h2 className="display text-3xl">{tr("Demand")}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <Panel title={tr("Most requested expertise")}>
              <BarList items={named(terms.skills)} blurAfter={lock} />
            </Panel>
            <Panel title={tr("Most requested project types")}>
              <BarList items={named(terms.sectors)} blurAfter={lock} />
            </Panel>
            <Panel title={tr("Top locations in demand")}>
              <BarList items={named(terms.locations)} blurAfter={lock} />
            </Panel>
            <Panel title={tr("Emerging demand · 30 days")}>
              <ul className="space-y-3">
                {emerging.length === 0 && <li className="text-sm text-muted">{tr("Not enough data yet.")}</li>}
                {emerging.map((e, i) => (
                  <li key={e.name} aria-hidden={!full && i > 0} className={cn("flex items-center justify-between text-[13px]", !full && i > 0 && "pointer-events-none select-none blur-[5px]")}>
                    <span>{tr(e.name)}</span>
                    <span className="flex items-center gap-1 font-medium text-success">
                      <TrendingUp className="size-3.5" /> {e.growth > 0 ? "+" : ""}
                      {e.growth}%
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="display text-3xl">{tr("Supply & discovery · Matching")}</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Panel title={tr("Most discovered makers")}>
              <ol className="space-y-2.5 text-[13px]">
                {discovered.length === 0 && <li className="text-sm text-muted">{tr("Not enough data yet.")}</li>}
                {discovered.map((d, i) => (
                  <li key={d.id} aria-hidden={!full && i > 0} className={cn("flex justify-between gap-2", !full && i > 0 && "pointer-events-none select-none blur-[5px]")}>
                    <span>
                      <span className="mr-2 text-muted">{i + 1}.</span>
                      {d.name} <span className="text-muted">· {d.city}</span>
                    </span>
                    <span className="tabular-nums text-muted">{tr("{count} views", { count: tr.number(d.views) })}</span>
                  </li>
                ))}
              </ol>
            </Panel>
            <Panel title={tr("Contact requests per month")}>
              <div className={cn(!full && "pointer-events-none select-none blur-[5px]")} aria-hidden={!full}>
                <TrendChart data={series} dataKey="connections" unit={tr("requests")} height={180} />
              </div>
            </Panel>
            <div className="grid grid-cols-2 gap-4">
              {[
                [`${clickRate}%`, tr("Click rate in the results"), tr("Profiles opened from a search, out of all appearances of makers in the results.")],
                [`${contactRate}%`, tr("Contact requests per profile opened"), tr("Contact requests for 100 profiles opened from a search.")],
                [tr.number(kpis.activePros), tr("Makers on SEFIKH"), tr("Published profiles of subscribed makers, today.")],
                [tr.number(impressions), tr("Appearances in the results (all makers)"), tr("Times any maker was shown in search results over the period.")],
              ].map(([v, l, d], i) => (
                <div key={l} className="rounded-3xl border border-line bg-paper p-5">
                  <p className={cn("display text-3xl", !full && i !== 2 && "select-none blur-[5px]")} aria-hidden={!full && i !== 2}>{v}</p>
                  <p className="mt-1 text-[12px] font-medium">{l}</p>
                  <p className="mt-1 text-[11px] text-muted">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {!full && (
          <div className="mt-12 border border-line bg-paper p-8 text-center">
            <Lock className="mx-auto size-6 text-brass" strokeWidth={1.4} />
            <h3 className="display mt-3 text-3xl">{tr("Full market intelligence")}</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{tr("Demand by expertise, locations, emerging trends, discovery and matching rates are included in the Intelligence plan for makers and the Studio plan for creatives, with detailed quarterly reporting.")}</p>
            <ButtonLink href={user?.role === "PRO" ? "/upgrade" : "/subscription"} className="mt-6">
              {tr("See plans")}</ButtonLink>
          </div>
        )}
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-line bg-paper p-6">
      <p className="mb-4 text-sm font-medium">{title}</p>
      {children}
    </div>
  );
}
