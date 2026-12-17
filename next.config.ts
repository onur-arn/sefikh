import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

// Moteurs de recherche : bloqués sur les prévisualisations Vercel, ou partout avec NO_INDEX=1. Le site en production est indexé.
const noIndex = process.env.NO_INDEX === "1" || (process.env.VERCEL_ENV !== undefined && process.env.VERCEL_ENV !== "production");
if (noIndex) securityHeaders.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Application fortement dynamique (sessions, messagerie) : modèle de rendu classique.
  cacheComponents: false,
  poweredByHeader: false,
  // Modules natifs à ne pas bundler (CLIP / ONNX, traitement d'image).
  serverExternalPackages: ["@huggingface/transformers", "onnxruntime-node", "sharp", "@react-pdf/renderer"],
  // CLIP est coupé sur Vercel (CLIP_MODE=off) : son moteur dépasserait la taille maximale d'une fonction.
  // Polices embarquées dans les PDF (devis, factures) : lues sur disque par @react-pdf/renderer.
  outputFileTracingIncludes: {
    "/api/quotes/[id]/pdf": ["./src/assets/fonts/**"],
    "/api/invoices/[id]/pdf": ["./src/assets/fonts/**"],
  },
  outputFileTracingExcludes: {
    "*": [
      "node_modules/onnxruntime-node/**", "node_modules/onnxruntime-web/**", "node_modules/@huggingface/transformers/**", ".cache/**", "storage/**", "prisma/*.db",
      // Allègement des fonctions (Functions Storage) : Prisma tourne avec le moteur natif « library »
      // (runtime/library.js + libquery_engine) ; les moteurs WebAssembly des autres bases, les versions
      // edge/react-native et les sourcemaps ne sont jamais chargés (~45 Mo par fonction).
      "node_modules/@prisma/client/runtime/*.wasm-base64.*",
      "node_modules/@prisma/client/runtime/*.map",
      "node_modules/@prisma/client/runtime/{edge,edge-esm,react-native,wasm-compiler-edge,wasm-engine-edge}.*",
      "node_modules/.prisma/client/query_engine_bg.wasm",
      // sharp utilise son binaire natif (linux-x64 sur Vercel) ; la version WebAssembly n'est qu'un secours.
      "node_modules/@img/sharp-wasm32/**",
    ],
  },
  images: {
    // Photos déjà redimensionnées et converties en WebP à l'envoi (sharp) : pas d'optimisation Vercel
    // (quota de transformations du plan Hobby, et un appel de fonction de moins par image et par taille).
    unoptimized: true,
    qualities: [60, 75, 85],
    localPatterns: [{ pathname: "/files/**" }, { pathname: "/images/**" }, { pathname: "/journal-demo/**" }],
  },
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [{ source: "/pricing", destination: "/subscription", permanent: true }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
