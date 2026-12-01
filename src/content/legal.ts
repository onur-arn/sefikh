// Textes juridiques officiels de SEFIKH (SAS 4S), rédigés par le cabinet Cogedis (version définitive du 30/11/2026).
// Généré à partir de « CGU_CGV_Mentions_Legales_SEFIKH_SAS_4S.docx » : ne pas reformuler sans validation juridique.
// Seule la version française fait foi (CGU art. 13, CGV art. 11).

export type LegalBlock =
  | { h2: string }
  | { h3: string }
  | { h4: string }
  | { p: string }
  | { ul: string[] }
  | { dl: [string, string][] }
  | { table: { head: string[]; rows: string[][] } };

export type LegalDoc = { title: string; updated: string; intro?: string; blocks: LegalBlock[] };

export const CGU: LegalDoc = {
  "title": "Conditions générales d’utilisation",
  "updated": "30 novembre 2026",
  "intro": "En vigueur à compter de la mise en ligne officielle de la plateforme www.sefikh.com.",
  "blocks": [
    {
      "h2": "ARTICLE 1 – Mentions légales et objet des CGU"
    },
    {
      "p": "La plateforme numérique de mise en relation accessible à l’adresse www.sefikh.com (ci‑après la « Plateforme ») est éditée par :"
    },
    {
      "ul": [
        "Dénomination et forme : SAS 4S, société par actions simplifiée au capital de 10 000 €,",
        "Immatriculation : 943 601 864 R.C.S. Caen — Numéro de TVA intracommunautaire : FR90943601864,",
        "Siège social : 3 Rue du Luxembourg, 14540 Castine-en-Plaine (France),",
        "Nom commercial : SEFIKH,",
        "Représentants légaux : Madame Seyma ATALAY, Présidente, et Madame Sule ATALAY, Directrice Générale, dûment habilitées,",
        "Directrice de la publication : Madame Seyma ATALAY,",
        "Contact support & RGPD : sule.atalay@sefikh.com — Téléphone : 07 86 39 36 04."
      ]
    },
    {
      "p": "Les présentes Conditions Générales d’Utilisation (ci‑après les « CGU ») ont pour objet de définir les modalités et conditions dans lesquelles la société SAS 4S (ci‑après la « Société » ou l'« Éditeur ») met à disposition la Plateforme et les services associés, et les conditions dans lesquelles les utilisateurs professionnels y accèdent et l’utilisent."
    },
    {
      "p": "La Plateforme s'adresse exclusivement aux professionnels agissant dans le cadre de leur activité commerciale, industrielle, artisanale ou libérale, établis en France, au sein de l'Union européenne ou à l'international. Toute inscription ou utilisation par un particulier ou un consommateur final est strictement interdite."
    },
    {
      "p": "Les CGU sont complétées, pour les formules d'abonnement et services payants, par les Conditions Générales de Vente (CGV) de la Société. En cas de contradiction, les CGV prévalent pour les aspects financiers et commerciaux."
    },
    {
      "h2": "ARTICLE 2 – Définitions"
    },
    {
      "p": "Aux fins des présentes CGU, les termes suivants ont la signification ci‑après :"
    },
    {
      "ul": [
        "« Plateforme » : le site internet accessible à l'adresse www.sefikh.com et ses éventuelles déclinaisons applicatives édités par la Société, permettant le sourcing et la mise en relation professionnelle entre Créatifs et Makers.",
        "« Créatif » : tout professionnel de la conception, du design, de l’architecture d’intérieur ou de la décoration agissant à titre professionnel via la Plateforme.",
        "« Maker » (ou « Artisan / Fabricant ») : tout artisan d’art, atelier, manufacture ou entreprise du bâtiment agissant à titre professionnel (artisan indépendant ou entreprise artisanale) présentant ses savoir-faire, matériaux et réalisations via la Plateforme.",
        "« Utilisateur » : toute personne physique ou morale agissant exclusivement à des fins professionnelles (Créatif ou Maker) disposant d’un Compte sur la Plateforme.",
        "« Client » : tout Utilisateur ayant souscrit à une offre d’abonnement payante régie par les CGV.",
        "« Compte » : l’espace personnel et professionnel de l’Utilisateur sur la Plateforme, accessible via identifiant et mot de passe.",
        "« Services » : les fonctionnalités de recherche assistée par intelligence artificielle, de présentation de portfolios, d'outil technique d'édition de devis, de messagerie avec traduction automatique et de mise en relation proposées sur la Plateforme.",
        "« Contrat Utilisateur » : tout contrat de prestation de services, de fabrication sur mesure, de conseil ou de travaux conclu directement et en dehors de la Plateforme entre un Créatif (ou son client final) et un Maker à la suite d’une mise en relation via la Plateforme."
      ]
    },
    {
      "h2": "ARTICLE 3 – Acceptation et modification des CGU"
    },
    {
      "p": "L’accès à la Plateforme et son utilisation impliquent l’acceptation pleine et entière des présentes CGU par l’Utilisateur. Lors de la création de son Compte, l’Utilisateur matérialise cette acceptation par un acte positif en cochant la case non pré-cochée : « J’ai lu et j’accepte les Conditions Générales d’Utilisation de la plateforme SEFIKH »."
    },
    {
      "p": "L’Utilisateur déclare et garantit disposer de la capacité juridique pour engager l’entreprise qu’il représente et agir exclusivement à des fins professionnelles."
    },
    {
      "p": "Conformément au Règlement (UE) 2019/1150 (P2B), la Société informe les Utilisateurs professionnels de toute modification substantielle des présentes CGU sur un support durable (courriel ou notification sur le Compte) au moins quinze (15) jours avant son entrée en vigueur."
    },
    {
      "h2": "ARTICLE 4 – Création de Compte, vérification et accès à la Plateforme"
    },
    {
      "h3": "4.1. Inscription et contrôle documentaire préalable (Devoir de vigilance et vérification du statut)"
    },
    {
      "p": "L’accès aux fonctionnalités complètes de la Plateforme est réservé aux Utilisateurs disposant d’un Compte validé. Pour créer un Compte, l’Utilisateur renseigne le formulaire d’inscription et fournit des informations exactes et à jour : dénomination sociale, forme juridique, numéro SIREN/SIRET (ou équivalent européen/international), adresse du siège ou de l’atelier, identité et coordonnées du représentant, et domaine d’activité."
    },
    {
      "p": "Afin de garantir la qualité, la sécurité des mises en relation et la vérification de l'éligibilité aux grilles tarifaires applicables (« Artisan indépendant » ou « Entreprise »), la validation et la mise en ligne du profil d'un Maker sont subordonnées à la transmission et au contrôle préalable par la Société des justificatifs suivants :"
    },
    {
      "ul": [
        "un extrait Kbis, un extrait d'immatriculation au Registre National des Entreprises (RNE), un avis de situation au répertoire SIRENE (INSEE) ou tout justificatif officiel équivalent datant de moins de trois (3) mois permettant d'attester de l'existence légale et du statut juridique (artisan indépendant ou société) du Maker ;",
        "une attestation d'assurance Responsabilité Civile Professionnelle (RC Pro) en cours de validité couvrant les activités déclarées ;",
        "le cas échéant, une attestation d'assurance Garantie Décennale en cours de validité pour les travaux soumis à l'obligation légale d'assurance construction."
      ]
    },
    {
      "p": "La Société se réserve le droit de refuser l'ouverture, de requalifier l'offre applicable ou de suspendre tout Compte dont les justificatifs seraient incomplets, périmés ou non conformes au statut déclaré. L’Utilisateur s’engage à renouveler annuellement ses attestations d'assurance et à mettre à jour sans délai ses informations."
    },
    {
      "h3": "4.2. Identifiants de connexion"
    },
    {
      "p": "Les identifiants de connexion (adresse email et mot de passe, ainsi que les accès supplémentaires souscrits dans le cadre d'une offre « Premium ») sont strictement personnels et confidentiels. L’Utilisateur est seul responsable de leur conservation et de toute action effectuée depuis son Compte. En cas d'utilisation non autorisée, il s'engage à en informer immédiatement la Société à l'adresse sule.atalay@sefikh.com."
    },
    {
      "h3": "4.3. Disponibilité et outils techniques (Traduction IA)"
    },
    {
      "p": "La Plateforme est accessible 24h/24 et 7j/7, sous réserve des opérations de maintenance ou cas de force majeure. La Société met à disposition un outil de traduction automatique des échanges via l'API DeepL ; cet outil étant fourni à titre d'aide technique, il appartient aux Utilisateurs de vérifier la précision technique et juridique des termes échangés avant toute signature de devis ou de contrat."
    },
    {
      "h2": "ARTICLE 5 – Rôle d'intermédiaire de la Plateforme, outil de devis et articulation BTP"
    },
    {
      "h3": "5.1. Neutralité technique et indépendance des Contrats Utilisateur"
    },
    {
      "p": "La Plateforme a pour objet exclusif de faciliter le sourcing et la mise en relation professionnelle entre Créatifs et Makers. Les Utilisateurs entrent en contact via la messagerie intégrée et concluent directement entre eux, en dehors de la Plateforme, leurs Contrats Utilisateur (devis, bons de commande, contrats de fabrication ou de sous-traitance), dont ils fixent librement les prix, délais, cahiers des charges et garanties."
    },
    {
      "p": "Dans le cadre de l'exploitation de la Plateforme, la Société agit exclusivement en qualité d'intermédiaire technique et d'hébergeur. Elle n’est ni maître d’ouvrage, ni maître d’œuvre, ni architecte, ni mandataire, ni sous‑traitant des Utilisateurs et n’est partie à aucun Contrat Utilisateur. Aucun flux financier relatif au règlement des prestations artisanales ou des chantiers ne transite par la Plateforme."
    },
    {
      "p": "En conséquence, la Société ne saurait être tenue responsable de l'absence de conclusion, de l'annulation, des retards d'exécution, des malfaçons, des défauts de conformité ou des impayés afférents aux Contrats Utilisateur."
    },
    {
      "h3": "5.2. Outil technique d'édition de devis et responsabilité fiscale des Makers"
    },
    {
      "p": "La Plateforme met à la disposition des Makers un module technique leur permettant d'éditer et de transmettre des projets de devis directement aux Créatifs. Ce module est fourni à titre d'outil purement technique de mise en forme :"
    },
    {
      "ul": [
        "les devis sont établis au nom propre, sous l'en-tête et sous la seule responsabilité du Maker émetteur, qui demeure l'unique cocontractant du destinataire ;",
        "il appartient à chaque Maker de vérifier et de paramétrer librement, sous sa responsabilité exclusive, l'ensemble des mentions légales obligatoires, son numéro de TVA intracommunautaire, le régime fiscal applicable (franchise en base, autoliquidation intracommunautaire, exonération) ainsi que le taux de TVA (y compris 0 %) applicable à sa prestation selon son pays d'établissement et celui de son client ;",
        "la Société ne fournit aucun conseil fiscal, juridique ou comptable et décline toute responsabilité en cas d'erreur de taux de TVA, d'omission de mention obligatoire ou de redressement fiscal relatif aux devis émis via la Plateforme."
      ]
    },
    {
      "h3": "5.3. Distinction avec les prestations de travaux réalisées en direct par la SAS 4S"
    },
    {
      "p": "À titre indépendant de l'exploitation de la Plateforme SEFIKH, la société SAS 4S exerce une activité historique de travaux, rénovation et aménagement en sous-traitance. Dans l'hypothèse où la SAS 4S viendrait à contracter directement en qualité d'entreprise générale ou de maître d'œuvre sur un projet spécifique, cette intervention fera systématiquement l'objet d'un contrat d'entreprise ou de sous-traitance écrit distinct, signé en dehors de la Plateforme, et soumis aux conditions générales propres à son activité BTP. À défaut de contrat écrit exprès signé par la SAS 4S en qualité de cocontractante aux travaux, celle-ci conserve uniquement son statut d'intermédiaire technique."
    },
    {
      "h3": "5.4. Service facultatif de facilitation amiable interne"
    },
    {
      "p": "En cas de différend survenant entre un Créatif et un Maker à l'occasion de l'exécution d'un Contrat Utilisateur, les parties peuvent solliciter l'intervention de la Société au titre d'un service facultatif de facilitation amiable, en adressant une demande motivée à sule.atalay@sefikh.com. La Société s'efforcera de favoriser le dialogue entre les professionnels concernés, sans toutefois être tenue à une obligation de résultat ni endosser le rôle d'arbitre ou de juge. Ce service amiable est sans préjudice du droit de chaque Utilisateur de saisir les juridictions compétentes."
    },
    {
      "h2": "ARTICLE 6 – Transparence du référencement (Règlement P2B) et système de notation"
    },
    {
      "h3": "6.1. Critères et paramètres de classement des profils"
    },
    {
      "p": "Conformément à l'article 5 du Règlement (UE) 2019/1150 (P2B), la Société informe les Utilisateurs que le classement des profils de Makers dans les résultats de recherche repose sur la combinaison des principaux paramètres suivants :"
    },
    {
      "ul": [
        "la pertinence algorithmique entre la requête du Créatif (mots-clés, image ou projet) et les spécialités, savoir-faire, matériaux et techniques renseignés par le Maker ;",
        "la localisation géographique de l'atelier ou la zone d'intervention déclarée ;",
        "le taux de complétude et la mise à jour régulière du profil et du portfolio ;",
        "le niveau d'abonnement souscrit : les Makers titulaires des formules payantes supérieures « Visibility » et « Intelligence » bénéficient d'un classement renforcé (mise en avant préférentielle) dans les résultats de recherche par rapport à la formule « Pro »."
      ]
    },
    {
      "h3": "6.2. Évolution vers un système d'avis et de notation"
    },
    {
      "p": "La Société se réserve la faculté d'activer ultérieurement une fonctionnalité permettant aux Créatifs d'évaluer les Makers ayant réalisé une prestation issue d'une mise en relation sur la Plateforme. Le cas échéant, seuls les avis reposant sur une collaboration avérée seront publiés, dans le respect des règles de loyauté et de modération prévues à l'article 7."
    },
    {
      "h2": "ARTICLE 7 – Obligations des Utilisateurs et modération (Règlement DSA)"
    },
    {
      "h3": "7.1. Loyauté et respect des réglementations"
    },
    {
      "p": "Chaque Utilisateur s’engage à publier des informations sincères et exactes (qualifications, labels, origine des matériaux, assurances), à ne pas usurper l'identité d'un tiers et à respecter l'ensemble des obligations sociales, fiscales et professionnelles qui lui incombent. Il appartient à chaque Utilisateur de procéder aux vérifications d'usage sur son cocontractant avant toute signature de devis."
    },
    {
      "h3": "7.2. Comportements interdits et signalement des contenus illicites"
    },
    {
      "p": "Il est strictement interdit de diffuser sur la Plateforme tout contenu illicite, diffamatoire, contrefaisant (notamment la publication de photographies de réalisations dont l'Utilisateur n'est pas l'auteur ou le titulaire des droits), ou de procéder à toute extraction automatisée (scraping) des bases de données."
    },
    {
      "p": "Conformément au Règlement (UE) 2022/2065 (Digital Services Act), tout Utilisateur peut signaler un profil ou un contenu manifestement illicite via le bouton de signalement dédié ou par courriel à sule.atalay@sefikh.com. La Société examine tout signalement motivé dans les meilleurs délais (sous 48 heures ouvrées) et peut procéder au retrait du contenu ou à la suspension du Compte concerné."
    },
    {
      "h2": "ARTICLE 8 – Conditions financières et renvoi aux CGV"
    },
    {
      "p": "L’accès à la Plateforme peut s'effectuer dans le cadre d'une offre découverte gratuite « Essentiel » (réservée aux Créatifs dans la limite de 3 recherches au total) ou par la souscription d'un abonnement payant dont les tarifs, durées et conditions de règlement sont définis dans les Conditions Générales de Vente (CGV). En cas de contradiction, les CGV prévalent pour toute question financière."
    },
    {
      "h2": "ARTICLE 9 – Propriété intellectuelle"
    },
    {
      "h3": "9.1. Éléments de la Plateforme"
    },
    {
      "p": "La Plateforme, la marque SEFIKH, son architecture, ses bases de données, algorithmes, chartes graphiques et textes sont la propriété exclusive de la Société SAS 4S. Toute reproduction ou extraction non autorisée est interdite et constitue une contrefaçon."
    },
    {
      "h3": "9.2. Contenus publiés par les Utilisateurs et licence promotionnelle"
    },
    {
      "p": "Les photographies, croquis, descriptifs et logos publiés par les Utilisateurs sur leur profil ou portfolio demeurent leur entière propriété. Pour la durée de son inscription et pour le monde entier, l’Utilisateur concède à la Société une licence non exclusive et gratuite de reproduction, de représentation et d’adaptation technique (recadrage, compression) de ses visuels :"
    },
    {
      "ul": [
        "aux fins d'affichage et de fonctionnement de la Plateforme ;",
        "à titre de référence commerciale et de promotion de la Plateforme SEFIKH sur ses supports de communication officiels (réseaux sociaux tels qu'Instagram, LinkedIn, Pinterest, dossiers de presse et newsletters), avec mention du nom ou de l'atelier de l'Utilisateur."
      ]
    },
    {
      "p": "L’Utilisateur garantit détenir l'ensemble des droits d'auteur et autorisations des clients finaux ou photographes nécessaires à cette diffusion et garantit la Société contre tout recours de tiers."
    },
    {
      "h2": "ARTICLE 10 – Données personnelles (RGPD) et obligations fiscales"
    },
    {
      "p": "Les données à caractère personnel recueillies auprès des Utilisateurs font l’objet d’un traitement par la Société, responsable de traitement, conformément au Règlement (UE) 2016/679 (RGPD) et à la loi Informatique et Libertés, pour les finalités de gestion des Comptes, exécution des Services, facturation et sécurité. Les droits des personnes (accès, rectification, effacement, opposition, portabilité) s'exercent auprès de sule.atalay@sefikh.com selon les modalités détaillées dans la Politique de Confidentialité accessible sur la Plateforme."
    },
    {
      "p": "Les règlements financiers relatifs aux Contrats Utilisateur s'effectuant directement et exclusivement en dehors de la Plateforme sans transit de fonds ni perception de commissions sur chantier par la Société, chaque Utilisateur demeure seul responsable de l'accomplissement de ses propres obligations comptables, fiscales et sociales."
    },
    {
      "h2": "ARTICLE 11 – Suspension, clôture de Compte et sort des données"
    },
    {
      "h3": "11.1. Résiliation à l'initiative de l'Utilisateur"
    },
    {
      "p": "Tout Utilisateur peut demander la clôture de son Compte depuis son espace personnel ou par email à sule.atalay@sefikh.com, sous réserve du respect des préavis d'abonnement prévus aux CGV et du règlement intégral des sommes dues. À l'expiration d'un abonnement payant :"
    },
    {
      "ul": [
        "Pour un Créatif : son Compte bascule automatiquement vers l'offre gratuite « Essentiel » (conservation du compte en lecture seule pour consulter les favoris et échanges existants, dans la limite du quota global de recherches gratuites), sauf demande expresse de suppression définitive ;",
        "Pour un Maker : en l'absence d'offre gratuite permanente, son profil est dépublié et suspendu pendant un délai de trente (30) jours afin de lui permettre de réactiver son abonnement ou d'exporter ses photographies et données de portfolio. Passé ce délai de 30 jours, le Compte et les contenus associés sont archivés puis supprimés."
      ]
    },
    {
      "h3": "11.2. Suspension ou résiliation pour manquement"
    },
    {
      "p": "Conformément au Règlement P2B, en cas de manquement aux présentes CGU (défaut de renouvellement des attestations d'assurance, fausses déclarations, non-paiement), la Société peut suspendre la visibilité du Compte après notification motivée. La résiliation définitive d'un professionnel est notifiée par écrit moyennant un préavis motivé de trente (30) jours, sauf fraude avérée, contenu manifestement illicite ou obligation légale imposant une cessation immédiate."
    },
    {
      "h2": "ARTICLE 12 – Responsabilité de la Société et Force majeure"
    },
    {
      "p": "La responsabilité de la Société ne peut être engagée qu’en cas de faute prouvée dans la fourniture de ses Services techniques et est strictement limitée aux dommages matériels directs, plafonnés au montant HT effectivement payé par le Client au cours des douze (12) derniers mois. La Société exclut toute responsabilité au titre des dommages indirects (perte de chance, de clientèle, de chiffre d'affaires ou de données)."
    },
    {
      "p": "Aucune Partie ne sera responsable en cas de force majeure au sens de l’article 1218 du Code civil (pannes généralisées des réseaux télécoms, défaillance majeure des hébergeurs cloud, catastrophes naturelles, décisions gouvernementales)."
    },
    {
      "h2": "ARTICLE 13 – Droit applicable – Médiation P2B – Règlement des litiges"
    },
    {
      "p": "Les présentes CGU sont régies par le droit français, quel que soit le pays d'établissement de l'Utilisateur. En cas de traduction des présentes CGU en langue anglaise ou dans toute autre langue étrangère, seule la version en langue française fait foi entre les Parties."
    },
    {
      "p": "Conformément à l'article 12 du Règlement (UE) 2019/1150 (P2B), en cas de différend relatif à l'application des présentes CGU ne pouvant être résolu directement par le service interne de la Société, les Utilisateurs professionnels établis dans l'Union européenne peuvent recourir à l'un des deux médiateurs indépendants suivants, avec lesquels la Société est disposée à engager une médiation :"
    },
    {
      "ul": [
        "Le Médiateur des entreprises (service public gratuit rattaché au Ministère de l'Économie et des Finances — www.mediateur-des-entreprises.fr) ;",
        "Le Centre de Médiation et d'Arbitrage de Paris (CMAP — 39 avenue Franklin D. Roosevelt, 75008 Paris — www.cmap.fr)."
      ]
    },
    {
      "p": "À défaut d’accord amiable ou de médiation dans un délai de trente (30) jours à compter de la notification écrite du litige par la Partie la plus diligente, compétence exclusive est attribuée aux tribunaux compétents du ressort de la Cour d’appel de Caen (Tribunal de Commerce de Caen), nonobstant pluralité de défendeurs ou appel en garantie."
    }
  ]
};

export const CGV: LegalDoc = {
  "title": "Conditions générales de vente",
  "updated": "30 novembre 2026",
  "intro": "En vigueur à compter de la mise en ligne officielle de la plateforme www.sefikh.com.",
  "blocks": [
    {
      "h2": "ARTICLE 1 – Champ d’application et objet"
    },
    {
      "p": "Les présentes Conditions Générales de Vente (ci-après les « CGV ») constituent, conformément à l’article L. 441‑1 du Code de commerce, le socle unique de la relation commerciale entre :"
    },
    {
      "ul": [
        "Le Prestataire : SAS 4S, société par actions simplifiée au capital de 10 000 €, immatriculée au RCS de Caen sous le numéro 943 601 864, N° TVA intracommunautaire : FR90943601864, siège social : 3 Rue du Luxembourg, 14540 Castine-en-Plaine, exploitant le nom commercial SEFIKH (ci‑après « le Prestataire ») ;",
        "Le Client : tout client professionnel (Créatif, studio d'architecture/décoration, artisan indépendant ou entreprise artisanale / de fabrication / bâtiment) agissant exclusivement dans le cadre de son activité professionnelle (ci‑après « le Client »)."
      ]
    },
    {
      "p": "Les présentes CGV régissent la souscription aux offres d’abonnement payantes donnant accès aux fonctionnalités avancées de sourcing, de mise en relation, de visibilité et d'analyse de marché sur la plateforme www.sefikh.com. Elles s'appliquent sans restriction ni réserve à toute souscription en ligne ou sur devis, à l'exclusion de toutes conditions générales d'achat du Client."
    },
    {
      "p": "Conformément aux dispositions du Code de la consommation (art. L. 221-3), les présentes relations étant conclues exclusivement entre professionnels pour les besoins de leur activité principale, le Client ne bénéficie d'aucun droit de rétractation de 14 jours."
    },
    {
      "h2": "ARTICLE 2 – Description des offres d'abonnement et commande"
    },
    {
      "h3": "2.1. Grille des offres d'abonnement"
    },
    {
      "p": "Le Prestataire propose deux gammes d'abonnements distinctes accessibles selon le profil professionnel du Client (tarifs affichés TTC pour la France incluant la TVA de 20 %, soit les montants HT correspondants détaillés ci-dessous) :"
    },
    {
      "h4": "A. Gamme Créatifs (Décorateurs, Architectes d'intérieur, Studios)"
    },
    {
      "table": {
        "head": [
          "Formule",
          "Tarif Mensuel",
          "Tarif Annuel",
          "Contenu & Fonctionnalités incluses"
        ],
        "rows": [
          [
            "Essentiel",
            "0 € TTC/mois\n(Gratuit)",
            "0 € TTC/an\n(Gratuit)",
            "Offre découverte : 3 recherches gratuites au total (projet, image ou catégorie), résultats et correspondances par IA, aperçu anonyme des artisans correspondants."
          ],
          [
            "Atelier",
            "149 € TTC/mois\n(124,17 € HT)",
            "1 490 € TTC/an\n(1 241,67 € HT)\n(2 mois offerts)",
            "Recherches IA illimitées, fiches entreprises complètes avec coordonnées, messagerie directe illimitée avec traduction automatique, bibliothèque de fournisseurs et artisans enregistrés."
          ],
          [
            "Premium",
            "299 € TTC/mois\n(249,17 € HT)",
            "2 990 € TTC/an\n(2 491,67 € HT)\n(2 mois offerts)",
            "Tout ce qui est inclus dans Atelier + espace documents cloud pour chaque projet, données de marché Trends & Insights complètes, 3 accès utilisateurs inclus (89 € TTC/mois [74,17 € HT] par accès supplémentaire)."
          ]
        ]
      }
    },
    {
      "h4": "B. Gamme Makers (Artisans d'art, Fabricants, Entreprises artisanales)"
    },
    {
      "table": {
        "head": [
          "Formule",
          "Tarif Artisan Indépendant",
          "Tarif Entreprise Artisanale",
          "Contenu & Fonctionnalités incluses"
        ],
        "rows": [
          [
            "Pro",
            "99 € TTC/mois (82,50 € HT)\n990 € TTC/an (825,00 € HT)",
            "149 € TTC/mois (124,17 € HT)\n1 490 € TTC/an (1 241,67 € HT)",
            "Création du profil professionnel vérifié, portfolio jusqu'à 60 photos, statistiques de visibilité."
          ],
          [
            "Visibility",
            "179 € TTC/mois (149,17 € HT)\n1 790 € TTC/an (1 491,67 € HT)",
            "299 € TTC/mois (249,17 € HT)\n2 990 € TTC/an (2 491,67 € HT)",
            "Tout Pro + classement renforcé dans les résultats de recherche, portfolio jusqu'à 120 photos, mises en avant éditoriales et contenus dédiés pour projets spéciaux réalisés via SEFIKH."
          ],
          [
            "Intelligence",
            "239 € TTC/mois (199,17 € HT)\n2 390 € TTC/an (1 991,67 € HT)",
            "399 € TTC/mois (332,50 € HT)\n3 990 € TTC/an (3 325,00 € HT)",
            "Tout Visibility + portfolio jusqu'à 200 photos, analyses de marché complètes, analyse avancée de la demande (apparitions en recherche, clics sur le profil, enregistrements, taux de correspondance moyen)."
          ]
        ]
      }
    },
    {
      "h3": "2.2. Critères d'éligibilité aux grilles « Artisan Indépendant » et « Entreprise Artisanale »"
    },
    {
      "p": "L'accès aux tarifs de la catégorie « Artisan Indépendant » est strictement réservé aux professionnels exerçant en entreprise individuelle (EI), sous le régime de la micro-entreprise ou en société unipersonnelle (EURL, SASU ou équivalent étranger) sans salarié, sur présentation préalable d'un justificatif officiel d'immatriculation datant de moins de trois (3) mois (extrait RNE, avis de situation SIRENE/INSEE ou extrait Kbis). La grille « Entreprise Artisanale » s'applique à toutes les sociétés pluripersonnelles (SARL, SAS, SA, etc.) ainsi qu'à toute structure employant du personnel salarié. En cas de déclaration inexacte ou de changement de statut en cours d'abonnement, le Prestataire se réserve le droit de basculer le Client sur la grille tarifaire correspondante à compter de la prochaine échéance."
    },
    {
      "h3": "2.3. Processus de commande et preuve"
    },
    {
      "p": "La souscription est réalisée en ligne depuis l'espace Client lorsque le Client sélectionne sa formule et sa périodicité, coche la case d'acceptation expresse des présentes CGV et des CGU, et valide son règlement. Les enregistrements informatiques conservés dans les systèmes du Prestataire et de son prestataire de paiement (Stripe) constituent la preuve des transactions."
    },
    {
      "h2": "ARTICLE 3 – Durée, offre de lancement, renouvellement et résiliation"
    },
    {
      "h3": "3.1. Durée et reconduction tacite"
    },
    {
      "p": "Les abonnements sont souscrits au choix du Client soit pour une durée mensuelle sans engagement pluriannuel (résiliable à tout moment et renouvelable par tacite reconduction de mois en mois), soit pour une durée ferme d'un (1) an (renouvelable par tacite reconduction pour des périodes successives d'un an)."
    },
    {
      "h3": "3.2. Offre de lancement"
    },
    {
      "p": "Dans le cadre de l'offre de lancement de la Plateforme, le Client bénéficie d'une remise commerciale de vingt pour cent (20 %) sur les deux (2) premiers mois de tout abonnement mensuel souscrit, ou de l'équivalent de deux (2) mois offerts sur le tarif annuel (correspondant aux tarifs annuels indiqués à l'article 2.1). Sauf résiliation dans les conditions de l'article 3.3, l'abonnement se poursuit ensuite au tarif standard en vigueur."
    },
    {
      "h3": "3.3. Résiliation et préavis"
    },
    {
      "p": "Le Client peut s'opposer au renouvellement automatique de son abonnement directement depuis les paramètres de son Compte ou par notification écrite adressée à sule.atalay@sefikh.com dans les délais suivants :"
    },
    {
      "ul": [
        "Pour les formules mensuelles sans engagement : l'abonnement est résiliable à tout moment en ligne depuis l'espace Client. Pour éviter le prélèvement de la période mensuelle suivante, la résiliation doit être effectuée au plus tard quarante-huit (48) heures avant la date d'échéance mensuelle en cours ;",
        "Pour les formules annuelles : la résiliation doit être notifiée au plus tard un (1) mois (30 jours calendaires) avant la date d'échéance annuelle."
      ]
    },
    {
      "p": "À défaut de notification dans ces délais, l'abonnement est reconduit pour une nouvelle période identique. Toute période mensuelle ou annuelle entamée est intégralement due et ne donne lieu à aucun remboursement au prorata temporis en cas d'arrêt anticipé d'utilisation par le Client."
    },
    {
      "h3": "3.4. Changement de formule (Upgrade / Downgrade) et accès supplémentaires Premium"
    },
    {
      "ul": [
        "Passage à une formule supérieure (Upgrade) : le changement prend effet immédiatement dès la validation en ligne. Le Client est facturé au prorata temporis de la différence tarifaire entre l'ancienne et la nouvelle formule pour la période restant à courir jusqu'à la prochaine échéance.",
        "Passage à une formule inférieure (Downgrade) : le changement prend effet uniquement à la prochaine échéance de facturation (mensuelle ou annuelle), sous réserve d'avoir été demandé dans les délais de préavis prévus à l'article 3.3.",
        "Accès supplémentaires (Offre Premium) : tout accès utilisateur supplémentaire souscrit au tarif de 89 € TTC/mois (74,17 € HT) dans le cadre de l'offre Premium est activé immédiatement, facturé au prorata temporis pour la période en cours, et renouvelé selon la même périodicité que l'abonnement principal."
      ]
    },
    {
      "h2": "ARTICLE 4 – Tarifs, révision des prix et modalités de règlement"
    },
    {
      "h3": "4.1. Prix et régime de TVA (France, Union européenne et International)"
    },
    {
      "p": "Les prix affichés sur la Plateforme sont exprimés en euros Toutes Taxes Comprises (TTC) incluant la TVA française au taux légal de 20 %. Le régime de facturation applicable dépend du lieu d'établissement du Client :"
    },
    {
      "ul": [
        "Clients établis en France : les abonnements sont facturés au tarif TTC affiché (incluant la TVA française de 20 %) ;",
        "Clients assujettis établis dans l'Union européenne (hors France) : la facturation s'effectue Hors Taxes (HT) en autoliquidation de TVA (sur la base des montants HT indiqués à l'article 2.1), sous réserve de la communication préalable d'un numéro de TVA intracommunautaire valide ;",
        "Clients professionnels établis hors Union européenne : les prestations de services numériques B2B sont facturées Hors Taxes (exonération de TVA en application des règles de territorialité fiscale), sous réserve que le Client justifie de son statut d'entreprise professionnelle établie hors de l'Union européenne."
      ]
    },
    {
      "p": "Une facture électronique détaillant les montants HT, le taux de TVA applicable et le montant TTC est émise à chaque échéance et mise à disposition dans l'espace Client."
    },
    {
      "h3": "4.2. Révision tarifaire"
    },
    {
      "p": "Compte tenu de l'enrichissement continu de la base de données et des fonctionnalités de la Plateforme, le Prestataire se réserve le droit de réviser le montant des abonnements. Toute augmentation tarifaire ne s'appliquera aux abonnements en cours qu'à compter de leur prochaine date anniversaire de renouvellement (annuelle), sous réserve d'en informer le Client par courriel au moins trente (30) jours avant l'entrée en vigueur du nouveau tarif, permettant au Client de résilier son abonnement s'il refuse cette modification."
    },
    {
      "h3": "4.3. Moyens de paiement et activation de l'accès"
    },
    {
      "p": "Les abonnements sont payables d'avance à la souscription puis à chaque date anniversaire par l'un des moyens sécurisés proposés via le prestataire de paiement agréé Stripe : Carte Bancaire (Visa, Mastercard, American Express), Apple Pay, Google Pay, prélèvement SEPA ou virement bancaire."
    },
    {
      "p": "Activation différée en cas de SEPA ou virement : Compte tenu des délais bancaires interbancaires de confirmation et du risque de rejet tardif liés aux prélèvements SEPA et virements, le Prestataire se réserve le droit de n'activer l'accès aux fonctionnalités payantes qu'après encaissement effectif et confirmation définitive des fonds sur son compte bancaire."
    },
    {
      "h2": "ARTICLE 5 – Retards de paiement, délai de grâce et impayés B2B"
    },
    {
      "p": "En cas d'échec de prélèvement automatique ou de défaut de paiement à l'échéance, le Client bénéficie d'un délai de grâce de sept (7) jours calendaires à compter de la notification d'incident de paiement pour régulariser sa situation. À défaut de régularisation intégrale à l'issue de ce délai de 7 jours :"
    },
    {
      "ul": [
        "le Prestataire suspend automatiquement l'accès aux fonctionnalités payantes et dépublie le profil du Client jusqu'au complet paiement des sommes dues, sans que cette suspension ouvre droit à indemnité ;",
        "conformément à l'article L. 441-10 du Code de commerce, des pénalités de retard égales au taux d'intérêt appliqué par la Banque Centrale Européenne (BCE) à son opération de refinancement la plus récente majoré de 10 points de pourcentage sont exigibles de plein droit dès le jour suivant la date d'échéance, sans qu'un rappel soit nécessaire ;",
        "une indemnité forfaitaire légale pour frais de recouvrement d'un montant de quarante (40) euros est également due de plein droit par facture impayée, sans préjudice d'une indemnisation complémentaire sur justificatifs si les frais exposés excèdent ce montant."
      ]
    },
    {
      "h2": "ARTICLE 6 – Rôle d'intermédiaire et limitation de responsabilité"
    },
    {
      "p": "Le Prestataire agit exclusivement en qualité d'intermédiaire technique de mise en relation. Tous les règlements financiers relatifs aux prestations d'architecture, de décoration, de fabrication ou de travaux convenues entre les Utilisateurs s'effectuent directement et intégralement en dehors de la Plateforme."
    },
    {
      "p": "La responsabilité du Prestataire ne peut être engagée qu'en cas de faute prouvée dans l'exécution de ses propres Services numériques et est plafonnée au montant HT effectivement perçu par le Prestataire au titre de l'abonnement du Client sur la période contractuelle en cours (dans la limite maximale des douze derniers mois). Le Prestataire ne répond d'aucun dommage indirect (perte de marge, de contrats ou d'image)."
    },
    {
      "h2": "ARTICLE 7 – Propriété intellectuelle et données personnelles"
    },
    {
      "p": "Les droits de propriété intellectuelle sur la Plateforme et sur les contenus publiés par le Client (incluant la licence promotionnelle accordée au Prestataire) sont régis par l'article 9 des CGU. Les traitements de données personnelles liés à la facturation et à l'exécution des abonnements sont régis par l'article 10 des CGU et la Politique de Confidentialité."
    },
    {
      "h2": "ARTICLE 8 – Imprévision"
    },
    {
      "p": "Les Parties entendent expressément écarter l’application de l’article 1195 du Code civil relatif à l’imprévision, chaque Partie acceptant d'assumer le risque d'un changement de circonstances imprévisible lors de la souscription."
    },
    {
      "h2": "ARTICLE 9 – Exécution forcée, exception d'inexécution et résolution"
    },
    {
      "p": "En cas de manquement grave d'une Partie à ses obligations essentielles, l'autre Partie pourra, après mise en demeure écrite restée infructueuse pendant un délai de quinze (15) jours, suspendre l'exécution de ses propres obligations (art. 1219 du Code civil), poursuivre l'exécution forcée en nature (art. 1221 du Code civil) ou notifier la résolution de plein droit du contrat aux torts de la Partie défaillante, sans préjudice de tous dommages et intérêts."
    },
    {
      "h2": "ARTICLE 10 – Force majeure"
    },
    {
      "p": "Aucune Partie n'est responsable en cas de force majeure au sens de l'article 1218 du Code civil. Si l'empêchement se poursuit au-delà de trente (30) jours consécutifs, chacune des Parties pourra résilier de plein droit le contrat sans indemnité par notification écrite."
    },
    {
      "h2": "ARTICLE 11 – Droit applicable, langue faisant foi et attribution de juridiction"
    },
    {
      "p": "Les présentes CGV sont soumises au droit français, quel que soit le pays d'établissement du Client. En cas de traduction des présentes CGV en langue anglaise ou dans toute autre langue étrangère pour les besoins du déploiement international de la Plateforme, seule la version en langue française fait foi en cas de contradiction ou de difficulté d'interprétation."
    },
    {
      "p": "En cas de litige relatif à la validité, l'interprétation ou l'exécution des présentes CGV, et à défaut d'accord amiable dans un délai de trente (30) jours suivant la notification écrite du grief, compétence exclusive est attribuée aux tribunaux du ressort de la Cour d'appel de Caen (Tribunal de Commerce de Caen), nonobstant pluralité de défendeurs ou appel en garantie."
    }
  ]
};

// Prestataires techniques réellement utilisés par la plateforme (le document de la juriste citait Supabase et Brevo,
// qui ne sont pas utilisés : base Neon, fichiers Vercel Blob, e-mails Resend). À signaler au cabinet.
const PROVIDERS: [string, string][] = [
  ["Hébergement du site et des fichiers", "Vercel Inc. — 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — www.vercel.com (serveurs d’exécution situés à Francfort, Union européenne)"],
  ["Base de données", "Neon, Inc. — www.neon.tech (données hébergées à Francfort, Union européenne)"],
  ["Paiements récurrents et facturation", "Stripe Payments Europe Ltd — 1 Grand Canal Street Lower, Dublin 2, Irlande — www.stripe.com"],
  ["Envoi des courriels transactionnels", "Resend, Inc. — www.resend.com"],
  ["Traduction automatique intégrée", "DeepL SE — Maarweg 165, 50825 Cologne, Allemagne — www.deepl.com"],
];

export const MENTIONS: LegalDoc = {
  title: "Mentions légales",
  updated: "30 novembre 2026",
  blocks: [
    { h2: "Éditeur de la Plateforme" },
    {
      dl: [
        ["Société", "SAS 4S — Société par actions simplifiée au capital social de 10 000 €"],
        ["Siège social", "3 Rue du Luxembourg, 14540 Castine-en-Plaine (France)"],
        ["Immatriculation", "943 601 864 R.C.S. Caen"],
        ["N° de TVA intracommunautaire", "FR90943601864"],
        ["Nom commercial", "SEFIKH"],
      ],
    },
    { h2: "Direction & Publication" },
    { dl: [["Présidente et Directrice de la publication", "Madame Seyma ATALAY"], ["Directrice Générale", "Madame Sule ATALAY"]] },
    { h2: "Contact Support & RGPD" },
    { dl: [["Adresse électronique", "sule.atalay@sefikh.com"], ["Téléphone", "07 86 39 36 04"]] },
    { h2: "Hébergement & Base de données" },
    { dl: PROVIDERS.slice(0, 2) },
    { h2: "Sous-traitants techniques (RGPD)" },
    { dl: PROVIDERS.slice(2) },
    { h2: "Propriété Intellectuelle" },
    { p: "L'ensemble de la structure, des bases de données, marques (SEFIKH), logos et contenus éditoriaux du site www.sefikh.com sont la propriété exclusive de la SAS 4S. Toute reproduction non autorisée est interdite." },
  ],
};

export const PRIVACY: LegalDoc = {
  title: "Politique de confidentialité",
  updated: "30 novembre 2026",
  intro: "La présente politique complète l’article 10 des Conditions générales d’utilisation. Elle décrit les traitements de données personnelles réalisés sur la plateforme www.sefikh.com.",
  blocks: [
    { h2: "Responsable de traitement" },
    { p: "SAS 4S (nom commercial SEFIKH), 3 Rue du Luxembourg, 14540 Castine-en-Plaine — 943 601 864 R.C.S. Caen. Contact pour toute question relative à vos données : sule.atalay@sefikh.com." },
    { h2: "Données collectées" },
    {
      ul: [
        "Données de Compte : nom, adresse électronique, mot de passe (conservé uniquement sous forme chiffrée), langue.",
        "Données professionnelles : dénomination, forme juridique, numéro SIREN/SIRET ou équivalent, adresse, coordonnées, domaine d’activité, justificatifs (immatriculation, attestations d’assurance).",
        "Contenus publiés : profil, portfolio, projets, messages, fichiers et devis échangés.",
        "Données d’utilisation : recherches effectuées, consultations de profils, journaux techniques et de sécurité (adresse IP, appareil).",
        "Données de facturation : formule souscrite, factures, coordonnées de facturation et numéro de TVA. Les données de carte bancaire sont traitées exclusivement par Stripe et ne sont jamais conservées par SEFIKH.",
      ],
    },
    { h2: "Finalités et bases légales" },
    {
      ul: [
        "Gestion des Comptes, fourniture des Services, messagerie et mise en relation (exécution du contrat).",
        "Facturation, comptabilité et vérification du statut des Makers (exécution du contrat et obligations légales).",
        "Sécurité de la Plateforme, prévention de la fraude, modération et traitement des signalements (intérêt légitime et obligations légales, Règlement DSA).",
        "Statistiques de marché anonymisées (Trends & Insights) et amélioration des Services (intérêt légitime).",
        "Envoi des courriels nécessaires au fonctionnement du service : confirmation de compte, réinitialisation de mot de passe, notifications de messages, facturation (exécution du contrat).",
      ],
    },
    { h2: "Durées de conservation" },
    {
      ul: [
        "Données de Compte et contenus : pendant toute la durée d’inscription, puis suppression selon les modalités de l’article 11 des CGU (30 jours après dépublication pour un Maker).",
        "Factures et pièces comptables : dix (10) ans, conformément aux obligations légales.",
        "Journaux de connexion et de sécurité : un (1) an au maximum.",
        "Historique de recherche utilisé pour les statistiques : anonymisé.",
      ],
    },
    { h2: "Destinataires et sous-traitants" },
    { p: "Les données sont accessibles aux seules personnes habilitées de la SAS 4S et, pour les besoins exclusifs du service, aux sous-traitants techniques suivants :" },
    { dl: PROVIDERS },
    { p: "Certains de ces prestataires sont établis aux États-Unis. Les transferts éventuels de données hors de l’Union européenne sont encadrés par les clauses contractuelles types de la Commission européenne ou par le cadre de protection des données UE–États-Unis (Data Privacy Framework)." },
    { h2: "Vos droits" },
    { p: "Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Vous pouvez télécharger vos données et supprimer votre Compte depuis les paramètres de votre espace, ou exercer vos droits par courriel à sule.atalay@sefikh.com. Vous pouvez également introduire une réclamation auprès de la CNIL (www.cnil.fr)." },
  ],
};

export const COOKIES: LegalDoc = {
  title: "Politique cookies",
  updated: "30 novembre 2026",
  blocks: [
    { h2: "Cookies strictement nécessaires" },
    {
      ul: [
        "sefikh_session : maintient votre connexion (30 jours).",
        "sefikh_vid : identifiant anonyme servant à compter les visites uniques.",
        "sefikh_locale : mémorise votre langue (1 an).",
      ],
    },
    { p: "Ces cookies sont indispensables au fonctionnement de la Plateforme et ne nécessitent pas votre consentement." },
    { h2: "Aucun cookie publicitaire" },
    { p: "SEFIKH n’utilise aucun cookie publicitaire ni traceur tiers. Si une mesure d’audience est ajoutée ultérieurement, elle sera configurée pour être exemptée de consentement ou un bandeau de recueil du consentement sera affiché." },
    { h2: "Paiement" },
    { p: "Lors d’un paiement, Stripe peut déposer ses propres cookies sur ses pages afin de prévenir la fraude." },
    { h2: "Contact" },
    { p: "SAS 4S (SEFIKH) — sule.atalay@sefikh.com." },
  ],
};

export const LEGAL_DOCS = { terms: CGU, sales: CGV, notice: MENTIONS, privacy: PRIVACY, cookies: COOKIES } as const;
export type LegalSlug = keyof typeof LEGAL_DOCS;
