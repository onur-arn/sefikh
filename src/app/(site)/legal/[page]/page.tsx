import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getT } from "@/i18n/server";
import { LEGAL_DOCS, type LegalBlock, type LegalSlug } from "@/content/legal";

// Textes officiels (SAS 4S, version validée par la juriste) : affichés en français dans toutes les langues,
// seule la version française faisant foi (CGU art. 13, CGV art. 11).

const NAV: [LegalSlug, string][] = [
  ["terms", "Terms of use"],
  ["sales", "Terms of sale"],
  ["notice", "Legal notice"],
  ["privacy", "Privacy policy"],
  ["cookies", "Cookie policy"],
];

const doc = (slug: string) => (slug in LEGAL_DOCS ? LEGAL_DOCS[slug as LegalSlug] : null);

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCS).map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[page]">): Promise<Metadata> {
  const d = doc((await params).page);
  return d ? { title: d.title } : {};
}

function Block({ b }: { b: LegalBlock }) {
  if ("h2" in b) return <h2 className="pt-6 text-lg font-semibold text-ink">{b.h2}</h2>;
  if ("h3" in b) return <h3 className="pt-2 font-semibold text-ink">{b.h3}</h3>;
  if ("h4" in b) return <h4 className="pt-2 font-mono text-[11.5px] uppercase tracking-[0.06em] text-brass">{b.h4}</h4>;
  if ("p" in b) return <p className="whitespace-pre-line">{b.p}</p>;
  if ("ul" in b)
    return (
      <ul className="space-y-1.5 pl-1">
        {b.ul.map((li) => (
          <li key={li} className="flex gap-2">
            <span className="text-brass">—</span>
            <span>{li}</span>
          </li>
        ))}
      </ul>
    );
  if ("dl" in b)
    return (
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[minmax(0,14rem)_1fr]">
        {b.dl.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-[13px] text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    );
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-ink text-left">
            {b.table.head.map((h) => (
              <th key={h} className="py-2 pr-3 align-bottom font-mono text-[10.5px] font-normal uppercase tracking-[0.06em] text-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.table.rows.map((row) => (
            <tr key={row[0]} className="border-b border-line align-top">
              {row.map((cell, i) => (
                <td key={i} className={i === 0 ? "py-2.5 pr-3 font-semibold text-ink" : "whitespace-pre-line py-2.5 pr-3"}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function LegalPage({ params }: PageProps<"/legal/[page]">) {
  const tr = await getT();
  const slug = (await params).page;
  const d = doc(slug);
  if (!d) notFound();
  return (
    <article className="container-x max-w-3xl py-16">
      <p className="eyebrow">{tr("Legal")}</p>
      <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px]" aria-label={tr("Legal")}>
        {NAV.map(([s, label]) => (
          <Link key={s} href={`/legal/${s}`} aria-current={s === slug ? "page" : undefined} className={s === slug ? "text-ink underline underline-offset-4" : "text-muted hover:text-ink"}>
            {tr(label)}
          </Link>
        ))}
      </nav>
      <h1 className="display mt-8 text-5xl" lang="fr">
        {d.title}
      </h1>
      <p className="mt-2 text-sm text-muted">{tr("Last updated: {updated}", { updated: d.updated })}</p>
      {tr.locale !== "fr" && (
        <p className="mt-6 border-l-2 border-brass pl-4 text-sm text-ink-soft">
          {tr("This document is published in French, the only legally binding version.")}
        </p>
      )}
      <div lang="fr" className="mt-8 space-y-4 leading-relaxed text-ink-soft">
        {d.intro && <p className="italic">{d.intro}</p>}
        {d.blocks.map((b, i) => (
          <Block key={i} b={b} />
        ))}
      </div>
    </article>
  );
}
