import { fileUrl } from "@/lib/utils";

/** Adresse d'une photo du Journal : fichier envoyé par l'admin (stockage) ou image fournie avec le site. */
export function journalPhotoSrc(key: string) {
  return key.startsWith("/") ? key : fileUrl(key)!;
}

/** Trois projets d'exemple (textes et images fictifs), créés depuis l'administration du Journal. */
export const DEMO_JOURNAL_PROJECTS = [
  {
    title: "Suite panoramique — hôtel de luxe",
    location: "Shanghai",
    year: 2025,
    makerName: "Atelier Noyer & Laiton",
    architect: "Studio Lianne Morel Architecture",
    description:
      "Rénovation de vingt suites avec vue sur le Bund : boiseries en loupe de noyer, mobilier sur mesure et coiffeuses en marbre réalisés par trois artisans de la plateforme, de l'esquisse à la pose.",
    photos: [
      { key: "/journal-demo/01.webp", width: 736, height: 920 },
      { key: "/journal-demo/12.webp", width: 735, height: 894 },
      { key: "/journal-demo/11.webp", width: 720, height: 958 },
    ],
  },
  {
    title: "Cuisine et bar d'un appartement haussmannien",
    location: "Paris",
    year: 2025,
    makerName: "Ébénisterie Delorme",
    architect: "Agence Camille Varenne",
    description:
      "Une cuisine en marqueterie de bois précieux et un bar sur mesure sous les moulures d'origine : ébénisterie, zellige et luminaires dessinés pour le lieu.",
    photos: [
      { key: "/journal-demo/07.webp", width: 736, height: 982 },
      { key: "/journal-demo/17.webp", width: 736, height: 1103 },
      { key: "/journal-demo/18.webp", width: 736, height: 920 },
    ],
  },
  {
    title: "Salle de bains et bar d'un hôtel particulier",
    location: "Bruxelles",
    year: 2024,
    makerName: "Maison Feuille d'Or",
    architect: "Atelier Hugo Ferrant",
    description:
      "Niche à la feuille d'or, vasque en onyx rétroéclairé et baignoire en cuivre : un projet mené avec les artisans de la plateforme, du prototype à l'installation.",
    photos: [
      { key: "/journal-demo/08.webp", width: 736, height: 1104 },
      { key: "/journal-demo/09.webp", width: 736, height: 971 },
      { key: "/journal-demo/10.webp", width: 650, height: 1199 },
    ],
  },
];
