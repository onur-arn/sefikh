# SEFIKH — Search Engine For Interior Know-How

Plateforme B2B de sourcing qui met en relation les **créatifs** (architectes d'intérieur, décorateurs, studios) avec les **makers** (artisans d'art, ateliers, fabricants, entreprises artisanales).

- **Créatifs** : une seule barre de recherche (description, image de référence, catégories, localisation), projets, messagerie avec traduction automatique, bibliothèque de fournisseurs.
- **Makers** : profil professionnel et portfolio, demandes qualifiées, devis en ligne, statistiques de visibilité, abonnement payant.

Interface en français, anglais, italien, espagnol et chinois. Code commenté en français.

En production sur [sefikh.com](https://sefikh.com).

---

## Démarrage

```bash
npm install
cp .env.example .env          # puis générer AUTH_SECRET : openssl rand -hex 32
npx prisma migrate deploy     # base SQLite locale (prisma/dev.db)
npm run db:seed               # données de démonstration
npm run dev                   # http://localhost:3000
```

Le premier `db:seed` télécharge le modèle CLIP (~150 Mo, dans `.cache/models`). Les identifiants des comptes de démonstration sont définis dans `prisma/seed.ts`.

### En local, sans services externes

| Service | Sans configuration |
|---|---|
| E-mails (`SMTP_*`) | enregistrés en base et visibles sur `/dev/mailbox` |
| Paiements (`STRIPE_*`) | paiement simulé sur `/checkout/simulate` (carte `4242 4242 4242 4242`, refus `4000 0000 0000 0002`) |
| Traduction (`DEEPL_API_KEY`, `ANTHROPIC_API_KEY`) | bouton de traduction indisponible |
| Fichiers (`BLOB_READ_WRITE_TOKEN`) | stockés sur disque (`STORAGE_DIR`) |

Toutes les variables sont décrites dans `.env.example`.

### Stripe en mode test

Renseigner `STRIPE_SECRET_KEY`, lancer `npm run stripe:listen` (Stripe CLI) et copier le secret `whsec_…` dans `STRIPE_WEBHOOK_SECRET`. Produits, prix, coupon de lancement et configuration du portail de changement d'offre sont créés automatiquement.

---

## Fonctionnalités

**Comptes** — inscription créatif / maker, vérification d'e-mail, mot de passe oublié, sessions et déconnexion des autres appareils, export et suppression des données (RGPD).

**Recherche** — analyse du texte (savoir-faire, matériaux, techniques, secteurs, lieux), similarité visuelle texte → photos et image → photos (CLIP, calculé localement), filtres et proximité géographique. Sans abonnement : 3 recherches au total et makers anonymisés côté serveur (`src/lib/access.ts`).

**Makers** — fiche publique (zones d'intervention, compétences, capacités de production, disponibilités), portfolio modéré avant publication, statistiques. Seul un abonnement payant rend une fiche visible.

**Projets et messagerie** — questionnaire de projet, conversations par projet, pièces jointes, accusés de lecture, présence, notifications in-app et e-mail, traduction automatique des messages.

**Devis** — outil de devis pour les makers, établi au nom de l'artisan émetteur (taux de TVA libre), acceptation et signature en ligne, export PDF.

**Abonnements** — offres créatifs (Essentiel, Atelier, Premium) et makers (Pro, Visibility, Intelligence, avec tarif « artisan indépendant »), mensuel ou annuel, offre de lancement, Stripe Checkout, changement d'offre confirmé sur une page Stripe (offre inférieure appliquée à l'échéance), résiliation, portail client, factures PDF, relance et suspension après 7 jours d'impayé. Catalogue dans `src/lib/plans.ts`.

**TVA** — prix TTC (TVA française de 20 %). Avec `STRIPE_TAX=1`, Stripe Tax facture HT avec autoliquidation les entreprises de l'UE disposant d'un numéro de TVA valide, et HT hors UE (CGV art. 4.1).

**Trends & Insights** — données de marché issues de l'activité réelle (recherches, vues, mises en relation).

**Administration** — `/admin` : utilisateurs, makers, modération des profils et photos, journal des e-mails, sessions ouvertes.

**Pages juridiques** — CGU, CGV, mentions légales, confidentialité et cookies dans `src/content/legal.ts` (textes validés, seule la version française fait foi : ne pas les reformuler sans validation juridique).

---

## Architecture

| Couche | Choix |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript strict |
| UI | Tailwind CSS v4, polices Cormorant Garamond et Jost, icônes Lucide, graphiques Recharts |
| Base de données | Prisma 6 — SQLite en local, PostgreSQL en production (schéma généré par `scripts/prisma-postgres.mjs`) |
| Auth | sessions en base (cookie httpOnly, jeton haché), bcrypt |
| E-mails | Nodemailer (SMTP) et journal `EmailLog` |
| Paiement | Stripe Checkout, Billing Portal, webhooks |
| Fichiers | disque en local, Vercel Blob en production |
| Images | sharp (validation par décodage, suppression EXIF, WebP, vignettes) |
| IA | CLIP ViT-B/32 local ; traduction DeepL, Claude en secours |

```
src/
  app/
    (site)/      pages publiques (accueil, recherche, makers, abonnements, insights, pages juridiques…)
    (auth)/      connexion, inscription, mot de passe, vérification
    (app)/       espace connecté (tableaux de bord, messages, devis, facturation)
    api/         routes JSON (messagerie, uploads, recherche image, facturation, webhook Stripe)
  components/    interface, formulaires, recherche, messagerie, tableaux de bord
  content/       textes juridiques
  i18n/          traductions (la clé est le texte anglais)
  lib/           auth, base, recherche, CLIP, stockage, facturation, e-mails, statistiques…
  proxy.ts       garde d'accès, protection CSRF des API
prisma/          schéma, migrations, données de démonstration
deploy/          scripts pour un serveur dédié (Ubuntu, PostgreSQL, Caddy, systemd, sauvegardes)
```

### Sécurité

Mots de passe et jetons hachés, cookies `httpOnly` + `SameSite=Lax` (+ `Secure` en production), vérification d'origine sur les API, limitation de débit, réponses identiques que le compte existe ou non, validation Zod côté serveur, fichiers validés par leur contenu, fichiers privés servis après contrôle d'accès, en-têtes de sécurité, webhook Stripe signé et idempotent.

### Traductions

Les textes passent par `tr("…")` (serveur : `getT`, client : `useT`). Après un ajout, lancer `npm run i18n:check` : il liste les traductions manquantes et contrôle les variables `{…}`.

### Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` / `build` / `start` | développement, build, production |
| `npm run lint` / `typecheck` | qualité |
| `npm run i18n:check` | vérification des traductions |
| `npm run db:migrate` / `db:deploy` | migrations |
| `npm run db:seed` / `db:reset` | (ré)initialiser les données de démonstration |
| `npm run db:studio` | explorer la base |
| `npm run stripe:listen` | relayer les webhooks Stripe en local |

---

## Production

Variables à définir : `APP_URL`, `AUTH_SECRET`, `DATABASE_URL` (PostgreSQL), `SMTP_*` et `MAIL_FROM`, `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`, `BLOB_READ_WRITE_TOKEN`, `DEEPL_API_KEY`, `ADMIN_EMAILS`, `CLIP_MODE`, et `STRIPE_TAX=1` pour la TVA européenne.

Webhook Stripe : `https://<domaine>/api/stripe/webhook`, événements `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`.

Sur Vercel, `vercel.json` applique le schéma PostgreSQL à chaque build. CLIP (~400 Mo de mémoire) dépasse la taille d'une fonction Vercel : `CLIP_MODE=off` y bascule la recherche par image sur l'empreinte couleur.
