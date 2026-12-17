import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Même règle que l'en-tête X-Robots-Tag (next.config.ts) : production indexée, prévisualisations bloquées.
  const noIndex = process.env.NO_INDEX === "1" || (process.env.VERCEL_ENV !== undefined && process.env.VERCEL_ENV !== "production");
  if (noIndex) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const base = process.env.APP_URL ?? "http://localhost:3000";
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/messages", "/api/", "/onboarding", "/checkout", "/dev/", "/files/queries/", "/files/attachments/", "/files/documents/"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
