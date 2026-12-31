/**
 * lib/guides.ts
 * Guides pratiques (requêtes d'information). Pas de promesses non vérifiables :
 * aucune certification ni assurance n'y est affirmée. Les renvois vers les
 * prestations portent les engagements ; la grille chiffrée vit sur /tarifs.
 *
 * Une page = une recherche : chaque guide vise la requête de son seoTitle et de
 * son h1. Les liens internes s'écrivent [ancre](/chemin) dans les paragraphes
 * et les listes.
 */
export interface GuideSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
  /** Paragraphes affichés après la liste ou le tableau. */
  after?: string[];
  /** Tableau optionnel, affiché sous les paragraphes. */
  /** prose : tableau de texte (cartes sur mobile), sinon tableau de valeurs chiffrées. */
  table?: { head: string[]; rows: string[][]; note?: string; prose?: boolean };
}

export interface Guide {
  slug: string;
  /** Titre éditorial : carte du sommaire /guides, fil d'Ariane, schéma Article. */
  title: string;
  /** H1 de la page. */
  h1: string;
  /** Balise title, affichée telle quelle (sans suffixe du site). */
  seoTitle: string;
  /** Meta description. */
  description: string;
  /** Résumé de la carte du sommaire /guides (page à ne pas modifier). */
  summary: string;
  /** Chapô sous le H1 ; absent quand le bloc `lead` en tient lieu. */
  intro?: string;
  /** Résumé en tête d'article, à la place du chapô et du CTA de fin ; ajoute les avis Google dans le héros. */
  lead?: {
    roles: string;
    points: string[];
  };
  sections: GuideSection[];
  faq: { question: string; answer: string }[];
  /** Prestation liée */
  service: { href: string; label: string };
  published: string; // ISO
  /** Plan à 6 H2 : titre « Questions fréquentes » rendu en H2. */
  faqHeading?: boolean;
  /** Dernière modification de fond (schéma Article dateModified) ; à défaut, `published`. */
  modified?: string; // ISO
  /** Libellé du fil d'Ariane (schéma BreadcrumbList) ; à défaut, `title`. */
  breadcrumb?: string;
  /** Paragraphes de clôture, affichés après la FAQ. Liens [ancre](/chemin). */
  outro?: string[];
  /** Section « Sources » en fin de page. Liens [ancre](/chemin). */
  sources?: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "envoyer-un-pli-confidentiel-paris",
    title: "Envoyer un pli confidentiel à Paris : bien préparer sa remise",
    h1: "Envoi sous pli confidentiel : comment procéder",
    seoTitle: "Envoi sous pli confidentiel : la méthode à Paris",
    description:
      "Envoi sous pli confidentiel à Paris : comment préparer le document, choisir la remise en main propre et suivre la course jusqu'à la signature.",
    summary:
      "Comment préparer, faire prendre en charge et suivre un pli confidentiel à Paris : conditionnement, remise en main propre, preuve de remise, course dédiée.",
    intro:
      "Contrat, acte, dossier de candidature, pièce d'un dossier judiciaire : certains documents ne doivent passer que par les mains de leur destinataire. Voici la méthode, étape par étape, avant de confier un tel document à un coursier.",
    sections: [
      {
        heading: "Préparer le document avant l'envoi",
        paragraphs: [
          "Le document voyage fermé et identifiable. Quelques précautions évitent la plupart des incidents :",
        ],
        list: [
          "Une enveloppe ou pochette opaque, fermée, sans mention du contenu à l'extérieur.",
          "Le nom complet du destinataire et, si besoin, son service ou son étage.",
          "Un numéro de téléphone joignable côté enlèvement et côté remise.",
          "Une référence de dossier, pour retrouver la course dans votre facturation.",
        ],
      },
      {
        heading: "Remise en main propre ou dépôt",
        paragraphs: [
          "La remise en main propre signifie que l'enveloppe n'est confiée ni à un accueil ni à un voisin : seul le destinataire nommé la reçoit. Si celui-ci est absent, le coursier vous appelle avant toute autre décision.",
          "Le dépôt à un accueil ou à un service courrier reste possible, mais seulement sur consigne de votre part. Choisissez-le quand le destinataire n'a pas à signer lui-même, et la main propre dès qu'il faut prouver qui a reçu le document.",
        ],
      },
      {
        heading: "Suivre la course jusqu'à la remise",
        paragraphs: [
          "Demandez toujours une preuve de remise : nom du destinataire, date et heure. C'est elle qui vous permet de justifier d'un dépôt ou d'une réception dans un dossier.",
          "À la commande, indiquez l'heure limite de remise réelle (par exemple une fermeture de greffe), les contraintes d'accès (badge, contrôle d'identité, interphone) et la personne à demander sur place. Ces éléments comptent plus que la distance pour tenir un délai.",
        ],
      },
      {
        heading: "Confier l'envoi à un coursier",
        paragraphs: [
          "Pour un document sensible ou urgent, la course dédiée est la plus adaptée : le coursier part de votre adresse et va directement chez le destinataire, sans arrêt intermédiaire. Pour des envois récurrents et moins pressés (courrier quotidien entre deux sites), une tournée régulière est plus économique. Pour les cabinets et les études, voyez notre [coursier avocat et notaire](/services/coursier-avocat-notaire).",
          "Le détail des engagements figure sur la page de notre [service de transport de plis confidentiels](/services/plis-confidentiels), et le [tarif d'une course](/tarifs) sur notre grille.",
        ],
      },
      {
        heading: "Sceller le pli avant le passage du coursier",
        paragraphs: [
          "Le pli se prépare avant l’arrivée du coursier, pas devant lui. Fermez l’enveloppe ou la pochette, vérifiez que le nom du destinataire est lisible et gardez un double de ce que contient le pli si vous en avez besoin pour votre dossier.",
          "Le coursier transporte le pli tel qu’il lui est remis : il ne l’ouvre pas et ne vérifie pas son contenu. Un pli fermé, sans mention du contenu à l’extérieur, limite aussi les questions à l’accueil du destinataire.",
        ],
      },
      {
        heading: "Choisir le bon service : pli simple, pli confidentiel, acte",
        paragraphs: [
          "Pour un document courant, une course dédiée suffit : un coursier pour un seul envoi, avec remise horodatée. Pour un pli dont le destinataire doit être le seul à le recevoir, choisissez la remise en main propre et décrivez-la à la commande. Notre [coursier plis confidentiels](/services/plis-confidentiels) correspond à ce besoin.",
          "Pour un acte, un dossier de procédure ou une pièce à remettre à une autre étude, voyez le [coursier avocat et notaire](/services/coursier-avocat-notaire). Le délai se choisit ensuite selon l’échéance : Normal (3 h), Urgent (1 h 30) ou Super (1 h), selon [nos tarifs](/tarifs).",
        ],
      },
      {
        heading: "Ce que le coursier ne fait pas",
        paragraphs: [
          "Le périmètre de la prestation est simple : le coursier prend en charge l’envoi fermé, le transporte directement et le remet à la personne désignée. Il n’ouvre pas le pli, ne contrôle pas son contenu et ne le laisse à un accueil que sur votre consigne.",
          "La remise horodatée établit qui a reçu l’envoi et à quelle heure. Elle ne remplace pas les formalités propres à un acte (signification, lettre recommandée) lorsque la loi les impose. En cas de doute sur ce qu’exige votre dossier, renseignez-vous auprès de votre conseil avant de commander.",
        ],
      },
    ],
    faq: [
      {
        question: "Puis-je faire remettre un document à une personne précise uniquement ?",
        answer:
          "Oui, indiquez à la commande que la remise se fait en main propre au destinataire nommé. Si celui-ci est absent, le coursier vous appelle avant toute autre décision.",
      },
      {
        question: "Comment savoir que le document est bien arrivé ?",
        answer:
          "La remise est horodatée avec le nom de la personne qui l'a reçu, et cette information est visible dans votre espace en ligne.",
      },
      {
        question: "Quel délai prévoir ?",
        answer:
          "Cela dépend de la distance et de l'heure. Pour une échéance stricte, appelez-nous avant de commander : nous vous confirmons ce qui est réaliste.",
      },
      {
        question: "Combien coûte un tel envoi dans Paris ?",
        answer:
          "Comme toute course : 28 € TTC en Normal (3 h), 42 € en Urgent (1 h 30) et 56 € en Super (1 h) intramuros. Le prix ne dépend pas du contenu de l'enveloppe.",
      },
      {
        question: "L'enveloppe peut-elle être regroupée avec d’autres envois ?",
        answer:
          "Non. Chaque envoi part en course dédiée : le coursier va directement de l’enlèvement au destinataire, sans arrêt intermédiaire.",
      },
    ],
    service: { href: "/services/plis-confidentiels", label: "Plis confidentiels" },
    published: "2026-09-21",
  },
  {
    slug: "transport-de-prelevements-medicaux",
    title: "Transport de prélèvements médicaux : les points à anticiper",
    h1: "Transport matériel médical : le guide des prélèvements",
    seoTitle: "Transport matériel médical : prélèvements et courses",
    description:
      "Transport de matériel médical et de prélèvements : conditionnement, chaîne du froid et course dédiée pour laboratoires et établissements de santé.",
    summary:
      "Faire transporter des prélèvements : conditionnement, délai de stabilité, température, remise et traçabilité. Ce qu'un laboratoire doit anticiper.",
    intro:
      "Un prélèvement a un délai de stabilité : passé ce délai, l'analyse peut être compromise. Ce guide rappelle ce qu'il faut anticiper côté expéditeur pour qu'un coursier puisse acheminer un échantillon dans de bonnes conditions.",
    sections: [
      {
        heading: "Ce que recouvre le transport de prélèvements",
        paragraphs: [
          "Tubes, flacons, écouvillons : chaque type d'échantillon a ses propres exigences de délai et de température, définies par le laboratoire destinataire. Le délai de stabilité commande tout le reste.",
          "Communiquez à la commande l'heure limite d'arrivée et la température de conservation demandée : le choix du mode de transport en découle.",
        ],
      },
      {
        heading: "Conditionnement et chaîne du froid",
        paragraphs: [
          "Les échantillons biologiques sont soumis à des règles de conditionnement et d'étiquetage, souvent désignées sous la référence UN3373 (catégorie B) pour le transport routier. Le conditionnement conforme est préparé par l'expéditeur, généralement selon les consignes du laboratoire destinataire.",
          "La température fait partie de la commande : un tube de sang réfrigéré ne voyage pas comme un échantillon à température ambiante. Le contenant isotherme est convenu à l'avance, et le coursier transporte le colis fermé tel qu'il est remis. Si votre envoi exige une conformité réglementaire particulière, précisez-la avant la commande : nous vous dirons clairement si nous pouvons la prendre en charge.",
        ],
      },
      {
        heading: "Organiser la course avec un laboratoire",
        paragraphs: ["Quatre informations suffisent à éviter la plupart des malentendus :"],
        list: [
          "L'identité du destinataire et son service de réception.",
          "L'heure limite d'arrivée et la température de conservation.",
          "Un contact joignable à l'enlèvement et à la remise.",
          "Le nombre de colis, pour vérifier la remise complète.",
        ],
      },
      {
        heading: "Passer du guide au service",
        paragraphs: [
          "Pour un prélèvement, la course dédiée évite les arrêts intermédiaires. La remise est horodatée avec le nom du réceptionnaire, ce qui permet de reconstituer le trajet en cas de question du laboratoire.",
          "Pour commander, voyez notre service de [coursier médical moto](/services/transport-medical). Pour les réactifs, consommables et instruments, lisez le guide de l'[expédition de matériel de laboratoire](/guides/expedier-du-materiel-de-laboratoire).",
          "Si vous vous approvisionnez en amont auprès d'un sourceur, comme [Asia Supply Partners](https://www.asiasupplypartners.com/), la livraison urgente en Île-de-France se commande ensuite séparément, en course dédiée.",
        ],
      },
      {
        heading: "Contenant isotherme et température de conservation",
        paragraphs: [
          "La température demandée figure dans les consignes du laboratoire destinataire. Elle se communique à la commande, avec le contenant prévu : c’est l’expéditeur qui prépare le colis, le coursier le transporte fermé, dans le sens indiqué, sans l’ouvrir.",
          "Pour un envoi qui doit rester au frais, ne comptez pas sur le trajet pour rattraper un conditionnement insuffisant. Si vous hésitez sur le contenant, appelez-nous avant de commander : nous vous disons ce que nous pouvons prendre en charge. Notre page de [transport de prélèvements sanguins](/services/transport-prelevements-sang) précise ce service.",
        ],
      },
      {
        heading: "Délais et horodatage de la course",
        paragraphs: [
          "Le délai de stabilité fixe l’heure limite d’arrivée, et c’est à partir d’elle que se choisit la formule : Normal (3 h), Urgent (1 h 30) ou Super (1 h). La prise en charge se fait en moins de 45 minutes, sous réserve de disponibilité au moment de la commande.",
          "L’heure de prise en charge et l’heure de remise sont enregistrées avec le nom de la personne qui reçoit le colis. Si le laboratoire s’interroge sur le délai d’un échantillon, vous pouvez reconstituer le trajet.",
        ],
      },
      {
        heading: "Laboratoires et EHPAD : deux cas d’usage",
        paragraphs: [
          "Un laboratoire envoie ses prélèvements vers un plateau technique ou un laboratoire partenaire : c’est le cas décrit sur notre page [coursier pour laboratoire](/services/coursier-laboratoire), avec des courses régulières entre les mêmes adresses.",
          "Un établissement d’hébergement pour personnes âgées envoie des prélèvements ponctuels vers le laboratoire qui assure les analyses : le déroulé est détaillé dans notre guide du [coursier pour EHPAD](/guides/coursier-ehpad-logistique-des-soins). Dans les deux cas, la course est dédiée et le colis part fermé.",
        ],
      },
    ],
    faq: [
      {
        question: "Qui prépare le colis de prélèvement ?",
        answer:
          "L'expéditeur : le laboratoire ou le cabinet remet un colis conditionné selon les consignes du laboratoire destinataire.",
      },
      {
        question: "Pouvez-vous respecter une température dirigée ?",
        answer:
          "Précisez le besoin à la commande. Nous vous répondons sur ce que nous pouvons assurer avant de valider la course.",
      },
      {
        question: "Que faire pour une urgence ?",
        answer:
          "Appelez la coordination au lieu de passer par le formulaire : nous confirmons la faisabilité avant l'enlèvement.",
      },
      {
        question: "Qu’est-ce que le triple emballage UN3373 ?",
        answer:
          "C’est le conditionnement des échantillons biologiques de catégorie B : un récipient étanche (le tube), un emballage secondaire étanche avec absorbant, et un emballage extérieur rigide étiqueté UN3373. Le coursier le transporte fermé, sans l’ouvrir.",
      },
      {
        question: "Combien coûte le transport d’un prélèvement ?",
        answer:
          "Le prix d’une course classique, selon la zone et le délai : par exemple 56 € TTC en Super (1 h) intramuros. Le contenant isotherme est compris.",
      },
    ],
    service: { href: "/services/transport-medical", label: "Transport médical" },
    published: "2026-09-21",
  },
  {
    slug: "prix-coursier-express-paris",
    title: "Prix d'un coursier express à Paris : ce qui fait varier le tarif",
    h1: "Prix coursier Paris : ce qui fait varier la facture",
    seoTitle: "Prix coursier Paris : tarifs 2026 et ce qui fait la facture",
    description:
      "28 € TTC une course dédiée à Paris, 39 € en petite couronne, 2 €/km au-delà de 8 km. La grille complète et les 5 erreurs de calcul.",
    summary:
      "Tarif d'un coursier à Paris : distance, délai, zone et volume. Comment connaître le prix avant de commander.",
    intro:
      "À Paris, une course dédiée coûte 28 € TTC en Normal, livrée sous 3 h, avec un enlèvement en moins de 45 minutes, sous réserve de disponibilité au moment de la commande. Au-delà de ce prix d'appel, la même course peut varier selon quelques critères précis : les connaître permet de comparer des offres sur des bases identiques.",
    sections: [
      {
        heading: "Prix coursier Paris : les composantes du tarif",
        paragraphs: [
          "Une course express se décompose en quelques postes : le trajet entre l'enlèvement et la remise, le délai demandé, le niveau de service qu'exige l'envoi et, pour les clients réguliers, le volume mensuel.",
          "Un pli remis contre preuve, un prélèvement avec contraintes de manutention ou un colis standard n'exigent pas le même niveau de service. Le volume compte aussi : un compte entreprise permet de régler les factures sous 30 jours et peut ouvrir une grille adaptée aux envois réguliers.",
          "Sur toute offre, trois éléments suffisent à juger le prix : la zone de départ et d'arrivée, le délai promis, et les conditions de facturation (TTC ou HT, paiement à la course ou compte entreprise). Si l'un des trois reste flou, la comparaison entre deux devis n'a pas de sens. Notre [grille de tarifs](/tarifs) détaille ces trois éléments pour chacune de nos formules.",
        ],
      },
      {
        heading: "Combien coûte une course à Paris, en petite couronne, en grande couronne",
        paragraphs: [
          "Le prix dépend d'abord de la zone. À Paris intramuros, une course coûte 28 € TTC en Normal (3 h), 42 € TTC en Urgent (1 h 30) et 56 € TTC en Super (1 h). En petite couronne (92, 93, 94), elle démarre à 39 € TTC en Normal, 58,50 € TTC en Urgent et 78 € TTC en Super, jusqu'à 8 km de route, puis 2 € TTC par km supplémentaire en Normal.",
          "En grande couronne (77, 78, 91, 95), il n'y a pas de prix fixe : le montant dépend de la distance depuis Paris, retour à vide compris, et s'affiche avant la commande. Quand le trajet traverse deux zones, la zone la plus éloignée s'applique. Pour le détail des communes et des délais, voyez notre page [coursier banlieue Paris](/zones/petite-couronne).",
          "Plus le délai est court, plus la course coûte cher : en intramuros, la même course coûte le double livrée en 1 h plutôt qu'en 3 h. Une course programmée à l'avance laisse un créneau plus large qu'une course immédiate, et une navette régulière, avec un passage fixé, est en général la formule la plus économique pour des besoins répétés.",
        ],
        table: {
          head: ["Zone", "Normal 3 h", "Urgent 1 h 30", "Super 1 h"],
          rows: [
            ["Paris", "28 €", "42 €", "56 €"],
            ["Petite couronne (dès)", "39 €", "58,50 €", "78 €"],
          ],
          note: "Prix par course, TTC (TVA 20 % comprise). Petite couronne : kilomètres compris jusqu'à 8 km de route. Grande couronne : prix selon la distance, affiché avant la commande.",
        },
      },
      {
        heading: "Prix d'un coursier : les 5 erreurs de calcul",
        paragraphs: [
          "Comparer deux devis de coursier est plus piégeux qu'il n'y paraît. Voici les cinq erreurs les plus fréquentes :",
        ],
        list: [
          "Comparer un prix HT à un prix TTC : l'écart est de 20 %.",
          "Ignorer le délai : un prix bas pour une livraison sous 3 h n'a rien à voir avec un prix pour une livraison sous 1 h.",
          "Oublier la zone la plus éloignée : dès que le trajet sort de Paris, c'est la zone de destination qui s'applique.",
          "Comparer une course dédiée à une course regroupée : le colis regroupé coûte moins cher, mais son heure d'arrivée dépend des autres envois de la tournée.",
          "Négliger les suppléments : certains coursiers facturent le poids, le nombre d'adresses ou l'attente. Chez One Connexion, la nature du colis (jusqu'à 18 kg) ne change pas le prix.",
        ],
      },
      {
        heading: "Course dédiée ou plateforme : quel coût réel",
        paragraphs: [
          "Le prix affiché ne dit pas tout : le coût réel inclut le risque de retard et le temps passé à suivre l'envoi. Une course dédiée mobilise un coursier pour un seul envoi, avec un trajet direct, une remise en main propre horodatée et un interlocuteur unique, c'est le principe de notre [méthode](/methode). Une plateforme mutualisée regroupe les envois pour baisser le prix unitaire, au prix d'un délai moins prévisible.",
          "Pour comparer deux coursiers, donnez à chacun les mêmes informations et posez les mêmes questions :",
        ],
        list: [
          "Le prix est-il TTC, et la facture détaille-t-elle le montant HT ?",
          "La course est-elle dédiée, ou le colis est-il regroupé avec d'autres envois ?",
          "Le prix change-t-il selon le poids, le contenu ou le nombre d'adresses ?",
          "Une preuve de remise, avec nom et heure, est-elle fournie ?",
          "Pour une estimation juste : adresses exactes, heure limite, nature du colis, poids et volume approximatifs, fréquence prévue.",
        ],
      },
      {
        heading: "Demander un devis",
        paragraphs: [
          "Les montants par zone et par délai figurent sur notre [grille tarifaire coursier](/tarifs), et le prix exact s'affiche avant de valider la commande. Pour des envois réguliers, le [compte entreprise](/services/compte-entreprise) applique un tarif dégressif selon le volume mensuel, avec des factures à régler sous 30 jours.",
          "Pour une course urgente dans Paris, voyez notre [service de coursier express](/services/coursier-express-paris) et notre [coursier urgent Paris](/services/coursier-urgent-paris).",
        ],
      },
    ],
    faq: [
      {
        question: "Comment connaître le prix avant de commander ?",
        answer: "Le prix s’affiche automatiquement dès que vous saisissez les adresses d’enlèvement et de livraison et le délai choisi.",
      },
      {
        question: "Une course urgente est-elle plus chère ?",
        answer:
          "Oui : un délai de 1 h coûte le double d'un délai de 3 h. Un créneau plus large réduit le prix.",
      },
      {
        question: "Le prix change-t-il selon le poids ou le contenu ?",
        answer:
          "Non. Un pli, un dossier ou un colis jusqu’à 18 kg coûtent le même prix : seuls la zone la plus éloignée du trajet et le délai comptent.",
      },
      {
        question: "Les prix sont-ils HT ou TTC ?",
        answer:
          "Les prix affichés sont TTC, TVA de 20 % comprise, pour les professionnels comme pour les particuliers. La facture détaille le montant HT et la TVA.",
      },
      {
        question: "Existe-t-il un prix dégressif ?",
        answer:
          "Oui, avec un compte entreprise : au-delà d’un volume mensuel régulier, un tarif dégressif s’applique et les factures se règlent sous 30 jours.",
      },
    ],
    service: { href: "/tarifs", label: "Grille tarifaire" },
    published: "2026-09-21",
    modified: "2026-11-02",
  },
  {
    slug: "expedier-du-materiel-de-laboratoire",
    title: "Expédier du matériel de laboratoire en Île-de-France : préparer l'envoi",
    h1: "Expédition matériel de laboratoire : le guide",
    seoTitle: "Expédition matériel de laboratoire : organiser l'envoi",
    description:
      "Expédition de matériel de laboratoire : préparer le colis, choisir le bon conditionnement et confier l'envoi à une course dédiée en Île-de-France.",
    summary:
      "Réactifs, consommables, pièce d'automate, instrument fragile : comment emballer et faire transporter du matériel de laboratoire en IDF, et à quel prix.",
    intro:
      "Un laboratoire fait circuler des réactifs, des consommables, des pièces d'automates et des instruments entre ses sites, ses fournisseurs et ses partenaires. Chacun de ces envois a ses propres contraintes. Ce guide vous aide à les identifier avant de commander une course, pour que le colis arrive à temps et en bon état.",
    sections: [
      {
        heading: "Préparer le matériel avant l'envoi",
        paragraphs: [
          "Derrière la même expression se cachent des envois très différents. Les consommables (cônes, tubes, plaques, gants) sont légers et peu sensibles. Les réactifs peuvent demander une température de conservation précise. Une pièce de rechange d'automate est souvent urgente, parce qu'elle immobilise une machine. Un instrument de mesure est fragile et doit voyager dans un sens donné.",
          "La plupart des incidents viennent d'une information manquante au moment de la commande. Voici ce qu'il faut savoir et transmettre :",
        ],
        list: [
          "La nature du contenu : consommable, réactif, pièce technique ou instrument.",
          "La température de conservation, s'il y en a une, et la durée pendant laquelle elle doit être tenue.",
          "La fragilité et le sens de transport, par exemple un appareil qui doit rester à plat.",
          "Le poids et les dimensions approximatives : un deux-roues transporte jusqu'à 18 kg, dans un top-case.",
          "L'heure limite d'arrivée réelle, par exemple le démarrage d'une série d'analyses.",
          "Le nom du destinataire, son service et un numéro joignable à l'enlèvement comme à la remise.",
        ],
      },
      {
        heading: "Conditionnement et étiquetage",
        paragraphs: [
          "Le coursier transporte le colis fermé, tel qu'il lui est remis. C'est donc à l'expéditeur de le préparer. Pour un instrument fragile, un calage qui empêche tout mouvement et une flèche indiquant le haut évitent l'essentiel des casses. Pour un réactif à conserver au froid, le contenant isotherme est convenu à la commande, et un relevé de température peut être joint si votre protocole l'exige.",
          "Certains produits demandent plus de précautions : solvants, produits corrosifs, gaz, carboglace. Selon leur nature et leur quantité, ils peuvent relever de la réglementation du transport de marchandises dangereuses, dite ADR, avec son propre étiquetage. Dans ce cas, appelez-nous avant de commander : nous vous dirons clairement si nous pouvons prendre l'envoi en charge ou s'il faut passer par un transporteur spécialisé.",
        ],
      },
      {
        heading: "Choisir le mode d'expédition",
        paragraphs: [
          "Le bon choix dépend de l'urgence et de la fréquence de vos envois. Le prix ne dépend ni du contenu ni du poids, jusqu'à 18 kg : seuls comptent la zone, la distance et le délai choisi. Le service fonctionne 7j/7, de 8h à 23h.",
        ],
        list: [
          "Course immédiate : pour une pièce qui bloque un automate ou un réactif attendu le jour même. Le coursier passe en moins de 45 minutes.",
          "Course programmée : pour un envoi prévu à l'avance, à une date et une heure choisies dans le formulaire. Elle se paie au tarif Normal.",
          "Tournée régulière : pour des navettes fréquentes entre deux sites, par exemple un réapprovisionnement en consommables plusieurs fois par semaine. Les jours et heures de passage sont fixés avec vous, sur devis.",
          "Envoi hors Île-de-France : la course assure le premier trajet, jusqu'aux locaux d'un transporteur national ou international en Île-de-France, ou jusqu'aux aéroports de Roissy et d'Orly. Le transporteur longue distance prend ensuite le relais.",
        ],
      },
      {
        heading: "Confier l'envoi à une course dédiée",
        paragraphs: [
          "En course dédiée, le coursier va directement chez le destinataire, sans arrêt intermédiaire, et la remise est horodatée avec le nom de la personne qui reçoit le colis. Voir aussi notre [coursier pour laboratoire](/services/coursier-laboratoire).",
          "Notre service de [transport de matériel médical](/services/transport-medical) détaille les engagements. Pour les échantillons biologiques, lisez notre guide du [transport de prélèvements médicaux](/guides/transport-de-prelevements-medicaux).",
        ],
      },
    ],
    faq: [
      {
        question: "Quel poids et quelle taille maximum pour un colis de laboratoire ?",
        answer:
          "18 kg, dans un top-case d'environ 60 × 40 cm. Au-delà de 10 kg, ou pour un colis encombrant, appelez-nous avant de commander.",
      },
      {
        question: "Pouvez-vous transporter des réactifs ou des produits chimiques ?",
        answer:
          "Cela dépend du produit et de la quantité. Pour tout produit susceptible d'être classé dangereux (solvant, corrosif, gaz, carboglace), contactez-nous avant de commander : nous confirmons ce qui est possible avant d'engager la course.",
      },
      {
        question: "Une pièce d'automate peut-elle être livrée le jour même ?",
        answer:
          "Oui, 7j/7 entre 8h et 23h. En course Super, la livraison se fait en 1 h, par exemple pour 56 € TTC intramuros. Le coursier passe en moins de 45 minutes.",
      },
      {
        question: "Comment ouvrir un compte pour les envois du laboratoire ?",
        answer:
          "L'ouverture du compte entreprise est immédiate. Il permet de commander en ligne, de suivre chaque course et de régler les factures sous 30 jours.",
      },
    ],
    service: { href: "/services/transport-medical", label: "Transport médical" },
    published: "2026-10-23",
  },
  {
    slug: "coursier-paris-banlieue",
    title: "Coursier entre Paris et la banlieue : zones, délais et prix",
    h1: "Coursier banlieue Paris : le guide pratique",
    seoTitle: "Coursier banlieue Paris : organiser une course hors Paris",
    description:
      "Coursier en banlieue parisienne : comment organiser une course vers ou depuis Paris, quelles zones couvrir et comment préparer votre envoi.",
    summary:
      "Coursier entre Paris et la banlieue : comment le prix est calculé en petite et grande couronne, quel délai choisir et comment préparer la course.",
    intro:
      "Envoyer un dossier de Paris à Nanterre, un colis de Montreuil à Créteil ou une pièce de Boulogne à Versailles : dès que la course sort de Paris, le prix et le délai ne se calculent plus de la même façon. Ce guide explique la méthode : ce qui change, comment préparer l'envoi et quelles zones sont desservies.",
    sections: [
      {
        heading: "Paris et banlieue : ce qui change pour une course",
        paragraphs: [
          "Dans Paris, le prix est le même d'un arrondissement à l'autre. Hors de Paris, il dépend de la distance, et c'est la zone la plus éloignée du trajet qui compte. Un aller de Paris 8e à Levallois-Perret est une course de petite couronne. Un trajet de Saint-Denis à Pontoise est une course de grande couronne, parce que l'une des deux adresses est dans le Val-d'Oise.",
          "En petite couronne, le prix suit la distance par la route entre l'enlèvement et la livraison : un prix fixe couvre les 8 premiers kilomètres, puis chaque kilomètre en plus est facturé. En grande couronne, il suit la distance entre Paris et l'adresse la plus éloignée, retour du coursier compris.",
          "Pour les trajets vers la banlieue, les rocades, La Défense ou les aéroports, nous utilisons des motos routières, plus adaptées que les scooters aux grands axes. Le colis voyage dans un top-case verrouillé, jusqu'à 18 kg.",
        ],
        table: {
          head: ["Délai", "Jusqu'à 8 km", "Chaque km en plus"],
          rows: [
            ["Normal 3 h", "39 €", "2 €"],
            ["Urgent 1 h 30", "58,50 €", "3 €"],
            ["Super 1 h", "78 €", "4 €"],
          ],
          note: "Petite couronne, tarifs TTC par course, TVA 20 % comprise. Le prix exact s'affiche avant de valider la commande.",
        },
      },
      {
        heading: "Préparer un envoi depuis la banlieue",
        paragraphs: [
          "Hors de Paris, les retards viennent rarement de la route. Ils viennent d'une adresse difficile à trouver ou d'un destinataire absent. Avant de commander, vérifiez ces points :",
        ],
        list: [
          "L'adresse complète avec le code postal, le bâtiment et l'étage, surtout dans les zones d'activité et les grands ensembles de bureaux.",
          "Le nom du destinataire et un numéro joignable côté enlèvement comme côté livraison.",
          "Les codes d'accès, l'entrée à utiliser et les horaires de réception, si le site ferme à l'heure du déjeuner.",
          "Le poids et la taille du colis, pour vérifier qu'il tient dans le top-case.",
          "Le délai réel : Normal (3 h), Urgent (1 h 30), Super (1 h), ou une course programmée à l'avance au tarif Normal. Le service fonctionne 7j/7, de 8h à 23h.",
        ],
      },
      {
        heading: "Les zones desservies",
        paragraphs: [
          "La petite couronne regroupe les trois départements qui touchent Paris : les Hauts-de-Seine (92), la Seine-Saint-Denis (93) et le Val-de-Marne (94). Les communes couvertes sont détaillées sur notre page [coursier en petite couronne](/zones/petite-couronne).",
          "La grande couronne regroupe la Seine-et-Marne (77), les Yvelines (78), l'Essonne (91) et le Val-d'Oise (95) : voyez notre page [coursier grand Paris](/zones/grande-couronne). Les aéroports de Roissy et d'Orly sont desservis au tarif de leur zone.",
          "Beaucoup de courses ne touchent pas Paris : un document entre deux agences, un colis entre un entrepôt et un client. Le coursier va directement d'une ville à l'autre, sans arrêt intermédiaire.",
        ],
      },
      {
        heading: "Passer d'un guide à une course",
        paragraphs: [
          "Saisissez les deux adresses avec leur code postal : la zone et le prix s'affichent avant de valider. Si la course doit desservir plusieurs destinataires, vous pouvez ajouter des adresses de livraison, payées au kilomètre depuis l'adresse précédente.",
          "Pour un envoi urgent au départ ou à l'arrivée de Paris, voyez notre service de [coursier express Paris](/services/coursier-express-paris).",
        ],
      },
    ],
    faq: [
      {
        question: "Combien coûte un coursier entre Paris et la petite couronne ?",
        answer:
          "En délai Normal, 39 € TTC jusqu'à 8 km entre l'enlèvement et la livraison, puis 2 € TTC par km en plus. Une course de 15 km coûte 53 € TTC. En Urgent, c'est 58,50 € puis 3 € par km, et en Super 78 € puis 4 € par km.",
      },
      {
        question: "Faites-vous des courses de banlieue à banlieue ?",
        answer:
          "Oui. Le coursier va directement d'une ville à l'autre, sans passer par Paris. En petite couronne, le prix suit les kilomètres entre les deux adresses. Si l'une des adresses est en grande couronne, le prix suit la distance depuis Paris de l'adresse la plus éloignée.",
      },
      {
        question: "Livrez-vous en dehors de l'Île-de-France ?",
        answer:
          "Non, nous livrons uniquement à Paris et en Île-de-France. Les aéroports de Roissy et d'Orly sont desservis au tarif de leur zone.",
      },
      {
        question: "Peut-on commander une course le dimanche ?",
        answer:
          "Oui. Le service fonctionne 7j/7, de 8h à 23h, dimanche compris. Pour un envoi prévu à l'avance, vous pouvez programmer la course à la date et à l'heure de votre choix.",
      },
      {
        question: "Comment ouvrir un compte pour les courses de l'entreprise ?",
        answer:
          "L'ouverture du compte entreprise est immédiate. Il permet de commander en ligne, de suivre chaque course et de régler les factures sous 30 jours.",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-10-29",
  },
  {
    slug: "livraison-le-jour-meme-entreprise",
    title: "Livraison le jour même pour les entreprises : bien l'organiser",
    h1: "Livraison le jour même pour les entreprises : comment l'organiser",
    seoTitle: "Livraison le jour même pour entreprise : guide B2B",
    description:
      "Livraison le jour même pour les entreprises à Paris et en Île-de-France : délais réels, formules, prix TTC et préparation de l'envoi.",
    summary:
      "Organiser une livraison le jour même en entreprise : quel délai choisir, combien ça coûte, comment préparer l'envoi et en garder la preuve.",
    intro:
      "Une pièce bloquée, un document à remettre avant la fermeture d'un greffe, un échantillon attendu pour le début d'une série : certaines livraisons ne peuvent pas attendre le lendemain. Ce guide explique comment organiser une livraison le jour même, quels délais existent et ce qu'il faut transmettre pour que l'envoi arrive à temps.",
    sections: [
      {
        heading: "Livraison le jour même : de quoi parle-t-on",
        paragraphs: [
          "Une livraison le jour même part et arrive dans la même journée de travail. Elle se distingue d'un envoi standard, qui s'organise sur un ou deux jours ouvrés, par une contrainte : l'heure limite de remise compte autant que la distance. Un dossier qui doit être déposé avant la fermeture d'un accueil ne se mesure pas en kilomètres, mais en minutes restantes.",
          "Dans une course dédiée, un coursier prend l'envoi à une adresse et le remet à une autre, sans passer par un centre de tri. C'est la forme la plus directe de livraison le jour même. Le service fonctionne 7j/7, de 8h à 23h : au-delà de cette plage, il faut prévoir une course pour le lendemain.",
        ],
      },
      {
        heading: "Choisir le bon délai",
        paragraphs: [
          "Le délai se choisit à la commande, et c'est lui qui fixe le prix. Trois formules existent : Normal (livraison sous 3 h), Urgent (sous 1 h 30) et Super (sous 1 h). Pour une course dans Paris, les prix TTC sont de 28 €, 42 € et 56 €.",
        ],
        table: {
          head: ["Zone", "Normal · 3 h", "Urgent · 1 h 30", "Super · 1 h"],
          rows: [
            ["Paris", "28 €", "42 €", "56 €"],
            ["Petite couronne (dès)", "39 €", "58,50 €", "78 €"],
          ],
          note: "Prix par course, TTC, TVA 20 % comprise. Petite couronne : 8 km de route compris, puis le kilomètre supplémentaire. Grande couronne : prix selon la distance, affiché avant la commande.",
        },
      },
      {
        heading: "Préparer la course en quelques minutes",
        paragraphs: [
          "Une course le jour même se joue sur les informations transmises à la commande. Un coursier qui perd dix minutes à chercher un interphone ou un service n'a plus la même marge. Indiquez :",
        ],
        list: [
          "L'adresse complète, avec le bâtiment, l'étage et le nom du service.",
          "Le nom et un numéro joignable du destinataire, côté enlèvement comme côté remise.",
          "Les codes d'accès, le badge ou le contrôle d'identité à prévoir.",
          "L'heure limite réelle de remise, par exemple la fermeture d'un accueil.",
          "Le poids et la taille du colis : un deux-roues transporte jusqu'à 18 kg, dans un top-case verrouillé.",
        ],
      },
      {
        heading: "Suivre la livraison et garder la preuve",
        paragraphs: [
          "Le suivi de la course est consultable en ligne. La remise est horodatée et nominative : le coursier note le nom de la personne qui reçoit l'envoi. C'est cette information qui sert en cas de question sur une réception.",
          "Pour une échéance stricte, prévenez le destinataire de l'arrivée de l'envoi et conservez le numéro de course dans votre dossier. Si la remise doit se faire à une personne précise, indiquez-le à la commande : en cas d'absence, le coursier vous appelle avant toute décision.",
        ],
      },
      {
        heading: "Course dédiée ou messagerie regroupée",
        paragraphs: [
          "Pour un envoi sans heure précise, une messagerie qui regroupe les colis sur une tournée reste économique. Le jour même, elle a une limite : l'heure d'arrivée dépend des autres envois de la tournée, et un colis peut arriver après l'heure attendue. Une course dédiée part directement de votre adresse et va au destinataire, sans arrêt intermédiaire. Elle coûte plus cher à l'unité, mais son délai est connu avant la commande.",
          "Une règle simple : si l'envoi peut arriver le lendemain sans conséquence, un envoi regroupé suffit. Si une heure précise compte, prenez la course dédiée. Pour comparer les offres sur des bases identiques, lisez notre guide sur le [prix d'un coursier à Paris](/guides/prix-coursier-express-paris).",
        ],
      },
      {
        heading: "Organiser des envois réguliers",
        paragraphs: [
          "Si vous faites appel au même service plusieurs fois par semaine, un [compte entreprise](/services/compte-entreprise) simplifie l'organisation : commande en ligne, suivi de chaque course et factures détaillées course par course, à régler sous 30 jours. Un tarif dégressif s'applique au-delà d'un volume mensuel régulier, et l'ouverture du compte est immédiate.",
          "Pour une course urgente dans Paris, voyez notre [service de coursier express](/services/coursier-express-paris).",
        ],
      },
    ],
    faq: [
      {
        question: "Peut-on commander une livraison le jour même le dimanche ?",
        answer:
          "Oui. Le service fonctionne 7j/7, de 8h à 23h, dimanche compris. Au-delà de cette plage, la course se programme pour le lendemain.",
      },
      {
        question: "Quel est le délai le plus court ?",
        answer:
          "La formule Super vise une livraison sous 1 h. Pour une course immédiate, le coursier se présente en moins de 45 minutes ; le délai total dépend de la distance et de l'heure. Si votre échéance est très serrée, appelez-nous avant de commander.",
      },
      {
        question: "Le prix change-t-il pour une livraison le jour même ?",
        answer:
          "Oui, c'est le délai qui fait le prix. À Paris, la formule Super coûte 56 € TTC, soit deux fois la formule Normal à 28 € TTC. Le prix exact s'affiche avant de valider la commande.",
      },
      {
        question: "Peut-on livrer hors Paris le jour même ?",
        answer:
          "Oui, en petite couronne (92, 93, 94) et en grande couronne (77, 78, 91, 95). En grande couronne, le prix dépend de la distance depuis Paris et s'affiche avant la commande. Nous ne livrons pas hors d'Île-de-France.",
      },
      {
        question: "Un compte entreprise est-il utile pour un envoi occasionnel ?",
        answer:
          "Pas forcément. Il devient utile dès que les envois se répètent : commandes, suivi et factures sont centralisés, et les factures se règlent sous 30 jours.",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-11-06",
  },
  {
    slug: "course-dediee-coursier",
    title: "Qu'est-ce qu'une course dédiée coursier ?",
    h1: "Qu'est-ce qu'une course dédiée coursier ?",
    summary: "Définition d'une course dédiée : un coursier, un seul envoi, un trajet direct. Ce qui la distingue d'une tournée groupée, et quand la choisir.",
    seoTitle: "Course dédiée coursier : définition et comparatif",
    description:
      "Qu'est-ce qu'une course dédiée coursier ? Un seul envoi, un trajet direct, une responsabilité traçable. Comparatif avec la tournée groupée et cas d'usage.",
    intro:
      "Une course dédiée coursier est une mission où le coursier ne transporte que votre envoi, du point de collecte au point de remise, sans arrêt intermédiaire pour un autre client. Vous réservez un véhicule et un chauffeur pour votre seul pli, sur un trajet direct. La dédiée s'achète pour la maîtrise du trajet, pas pour le prix au kilomètre.",
    sections: [
      {
        heading: "Définition : un mode d'exécution, pas un niveau de gamme",
        paragraphs: [
          "Une course dédiée est une prestation de transport express dans laquelle un coursier se voit confier un envoi unique et le remet à son destinataire sans collecter ni livrer autre chose en chemin. Le véhicule est mobilisé pour vous pendant la durée de la mission. Personne d'autre ne monte dans le coffre, personne d'autre ne dicte l'ordre des arrêts.",
          "Le mot décrit la manière dont la mission est organisée, pas le véhicule. Un coursier à vélo peut faire une course dédiée dans Paris intra-muros, un utilitaire peut faire une tournée groupée en petite couronne.",
        ],
        list: [
          "Un seul expéditeur par mission, un seul destinataire.",
          "Un itinéraire direct, sans détour pour charger ou déposer chez un tiers.",
          "Une responsabilité traçable de bout en bout : le coursier qui prend le pli est celui qui le remet.",
        ],
      },
      {
        heading: "Comment se déroule une course dédiée",
        paragraphs: [
          "Le déroulé est simple : vous transmettez la demande (adresse de collecte, adresse de remise, nature de l'envoi, créneau souhaité), le prestataire affecte un coursier et confirme la prise en charge. Le coursier récupère l'envoi, vérifie ce qu'il prend, part directement vers le destinataire, puis la remise se fait contre signature ou contre accusé, selon ce que vous avez demandé. Vous recevez la confirmation de livraison.",
          "Pour un envoi sensible, cadrez l'étape de collecte : un coursier qui récupère un colis scellé doit pouvoir constater l'état du scellé avant de partir. Un scellé déjà rompu à la collecte ne peut pas être imputé au transporteur.",
          "Sur une dédiée, vous achetez une fenêtre de disponibilité et non une place dans un planning partagé. Si l'accueil du destinataire est occupé, le coursier peut attendre quelques minutes, dans la limite prévue par le contrat.",
        ],
      },
      {
        heading: "Course dédiée ou tournée groupée : le comparatif",
        paragraphs: [
          "Les deux formats répondent à des besoins différents. Le tableau compare les critères observables. Aucun prix n'y figure : les tarifs dépendent du trajet, du véhicule et de l'horaire.",
        ],
        table: {
          head: ["Critère", "Course dédiée", "Tournée groupée"],
          rows: [
            ["Nombre d'envois par véhicule", "Un seul", "Plusieurs, mutualisés"],
            ["Itinéraire", "Direct, collecte puis remise", "Ordonné selon les autres clients"],
            ["Maîtrise de l'heure de remise", "Élevée, le trajet ne dépend que de vous", "Dépendante des arrêts précédents"],
            ["Chaîne de responsabilité", "Courte : un coursier du début à la fin", "Plus longue, plusieurs manipulations"],
            ["Coût par envoi", "Plus élevé, le véhicule est mobilisé pour vous", "Plus bas, partagé entre expéditeurs"],
            ["Pertinent pour", "Plis confidentiels, pièces sensibles, délais serrés", "Volume de plis courants, zones proches"],
            ["Attente à la remise", "Possible dans la limite du contrat", "Difficile, elle décale la suite"],
            ["Traçabilité", "Suivi d'une mission unique", "Suivi d'une tournée multi-arrêts"],
          ],
        },
      },
      {
        heading: "Quand la course dédiée s'impose",
        paragraphs: [
          "Trois contextes justifient le plus souvent une dédiée. D'abord les pièces à valeur juridique ou contractuelle (acte notarié, contrat signé, dossier à remettre avant clôture) : la preuve de remise doit être conservée, et une dédiée avec accusé de réception répond à cette exigence. Ensuite les envois dont la confidentialité est structurante, comme un pli de licenciement ou un rapport d'audit, qui ne doivent pas voyager avec les plis d'autres expéditeurs. Enfin les envois fragiles ou sensibles au transport, comme les échantillons ou le matériel de laboratoire, car chaque arrêt d'une tournée est une occasion de cogner un colis.",
          "À l'inverse, un pli courant sans contrainte d'heure ni de confidentialité supporte très bien une tournée groupée. Une entreprise qui envoie une vingtaine de plis administratifs dans le même quartier n'a pas besoin de vingt véhicules dédiés.",
        ],
        list: [
          "Envoi courant, sans contrainte d'heure : tournée groupée.",
          "Pièce juridique ou contractuelle : course dédiée avec accusé de réception.",
          "Document confidentiel : course dédiée, pli scellé et remise contre signature.",
          "Échantillon ou matériel fragile : course dédiée pour limiter les manipulations.",
        ],
      },
      {
        heading: "Ce que la course dédiée ne règle pas",
        paragraphs: [
          "Une course dédiée n'est pas plus rapide qu'une autre si le trajet et le trafic sont identiques. Elle ne remplace ni une préparation soignée du colis, ni la vérification de l'identité du destinataire à la remise. Une adresse fausse fait déplacer le coursier pour rien, dédié ou non.",
          "Elle ne convient pas non plus aux volumes : livrer cinquante plis dans la journée en dédiée n'a pas de sens économique. Pour ce cas, une [livraison le jour même](/guides/livraison-le-jour-meme-entreprise) organisée en tournée est plus adaptée.",
        ],
      },
    ],
    faq: [
      {
        question: "Une course dédiée coursier est-elle la même chose qu'un coursier express ?",
        answer:
          "Non. Le coursier express désigne la promesse de délai, souvent dans la journée. La course dédiée désigne le mode d'exécution : un seul envoi par véhicule, trajet direct. Un coursier express peut être dédié ou groupé.",
      },
      {
        question: "Combien de plis puis-je envoyer lors d'une course dédiée ?",
        answer:
          "Un seul envoi par mission, c'est la définition. Plusieurs plis pour un même destinataire peuvent voyager ensemble dans la même mission. Dès qu'il y a plusieurs destinataires, il faut une tournée groupée ou plusieurs dédiées.",
      },
      {
        question: "La course dédiée coûte-t-elle toujours plus cher ?",
        answer:
          "Par envoi, en général oui, puisque le véhicule est mobilisé pour vous seul. Le calcul se fait à l'échelle de l'enjeu : si un retard entraîne une reprise, une reprogrammation ou une perte contractuelle, la dédiée peut être l'option la moins coûteuse au total.",
      },
      {
        question: "Comment vérifier qu'un prestataire me facture bien une dédiée ?",
        answer:
          "Demandez à la commande : « le coursier part-il avec mon seul envoi ? ». La réponse doit être explicite. Demandez aussi si le contrat prévoit l'exclusivité du véhicule pendant la mission.",
      },
      {
        question: "Une course dédiée est-elle adaptée aux envois confidentiels ?",
        answer:
          "Elle réduit le nombre d'intermédiaires, ce qui est un prérequis. Elle ne suffit pas seule : le pli doit être scellé, référencé et remis contre signature. La confidentialité se construit avec la procédure d'envoi, pas seulement avec le mode de transport. Voir le guide [pli confidentiel à Paris](/guides/envoyer-un-pli-confidentiel-paris).",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-11-10",
  },
  {
    slug: "delai-formules-coursier-express",
    title: "Combien de temps met un coursier express pour livrer en Île-de-France ?",
    h1: "Combien de temps met un coursier express pour livrer en Île-de-France ?",
    summary: "Délai d'un coursier express en Île-de-France : enlèvement en moins de 45 min, puis livraison sous 3 h, 1 h 30 ou 1 h selon la formule.",
    seoTitle: "Délai coursier express Île-de-France : par formule",
    description:
      "Combien de temps met un coursier express pour livrer en Île-de-France ? Enlèvement en moins de 45 min, livraison sous 3 h (Normal), 1 h 30 (Urgent) ou 1 h (Super).",
    intro:
      "Comptez moins de 45 minutes pour l'enlèvement, puis sous 3 heures en Normal, sous 1 h 30 en Urgent ou sous 1 heure en Super, pour une course dédiée.",
    sections: [
      {
        heading: "Combien de temps met un coursier express pour livrer en Île-de-France, concrètement",
        paragraphs: [
          "La réponse directe : le délai total se décompose en deux séquences. D'abord l'enlèvement, annoncé en moins de 45 minutes chez One Connexion, 7 jours sur 7 entre 8h et 23h, sous réserve de disponibilité au moment où vous commandez. Ensuite le trajet jusqu'au destinataire, qui suit la formule retenue. Une course en formule Super vise la livraison sous 1 heure après enlèvement. La formule Urgent vise sous 1 h 30. La formule Normal vise sous 3 heures. Pour un besoin immédiat, voyez notre service de [coursier urgent](/services/coursier-urgent-paris).",
          "Ce découpage a son importance. Beaucoup de prestataires communiquent un chiffre unique, du genre « livraison en 1 heure », sans préciser s'il inclut le temps d'enlèvement. Chez One Connexion, la confirmation se fait avant d'engager la course : vous savez à quelle heure le coursier arrive, et vous savez quelle formule vous avez choisie. Le délai annoncé correspond au délai réel parce que la course est dédiée, sans regroupement avec d'autres colis et sans passage par un centre de tri.",
          "Autre point à intégrer : le coursier ne part pas d'un entrepôt. Il part de l'adresse d'enlèvement que vous indiquez. Le trajet est donc celui de votre expédition, pas celui d'un réseau logistique. C'est ce qui rend le calcul lisible : vous connaissez vos deux adresses, vous connaissez l'heure de prise en charge, vous pouvez estimer le reste.",
          "La zone change la donne. Un trajet intra-Paris en deux-roues et un trajet Paris vers la grande couronne ne se jouent pas de la même façon. Le deux-roues passe là où un utilitaire reste bloqué, ce qui fait la différence aux heures de pointe. Sur les trajets vers la banlieue, La Défense, Roissy ou Orly, ce sont les motos routières qui prennent le relais.",
        ],
      },
      {
        heading: "Comment se déroule une course express, étape par étape",
        paragraphs: [
          "Le mécanisme est simple, et c'est justement sa simplicité qui rend le délai tenable. Voici comment une course se déroule chez One Connexion.",
        ],
        list: [
          "Vous saisissez les deux adresses, l'enlèvement et la destination. Le prix s'affiche tout de suite, sans inscription.",
          "Vous choisissez la formule : Normal, Urgent ou Super. Chacune correspond à un engagement de délai différent.",
          "La faisabilité et le prix sont confirmés avant que la course ne soit engagée. Si le créneau n'est pas tenable, vous le savez avant, pas après.",
          "Un coursier passe chercher le pli ou le colis en moins de 45 minutes, dans la plage 8h-23h, 7j/7.",
          "La course est dédiée : un seul envoi à bord, trajet direct vers le destinataire, sans autre arrêt en route.",
          "La remise est horodatée. Vous suivez l'avancement de la course en ligne jusqu'à la remise.",
          "La facture avec TVA détaillée arrive par e-mail à la livraison. Le paiement se fait par carte via Stripe, ou sur facture à 30 jours pour les comptes entreprise.",
        ],
      },
      {
        heading: "Ce déroulé explique pourquoi le délai tient",
        paragraphs: [
          "Ce déroulé explique pourquoi le délai tient. Une livraison mutualisée fait attendre votre colis jusqu'à la fin d'une tournée qui comporte plusieurs arrêts. Une course dédiée part pour vous seul. Le temps de trajet n'est donc pas gonflé par les livraisons des autres clients. Pour un envoi à livrer dans la journée sans formule express, la [livraison le jour même](/services/livraison-jour-meme-b2b) pour les entreprises est l'alternative.",
          "La nature de l'envoi entre aussi dans l'organisation, même si elle ne change pas le tarif, qui dépend seulement de la zone et du délai. Un pli juridique destiné à un tribunal ou à un notaire exige une remise en main propre avec preuve de dépôt horodatée. Un prélèvement ou un échantillon de laboratoire peut nécessiter un contenant isotherme pour rester au frais. Ces procédures se calent sur le même squelette de course, avec les mêmes repères de temps.",
        ],
      },
      {
        heading: "Lire le tableau : formule et géographie",
        paragraphs: [
          "Deux lectures possibles de ce tableau. La première porte sur la formule : plus vous serrez le délai, plus le prix monte, et le tarif dépend de la zone et du délai. La seconde porte sur la géographie : la plage horaire de service reste la même partout en Île-de-France, mais le temps de trajet réel dépend de la distance et de la circulation. Un colis jusqu'à 18 kg peut être pris en charge, ce qui couvre la majorité des envois professionnels courants.",
          "Pour situer le budget avant de choisir une formule, la page sur le [prix d'une course](/guides/prix-coursier-express-paris) de [coursier express à Paris](/services/coursier-express-paris) détaille ce qui fait varier la facture. Et si votre destinataire se trouve hors de la capitale, le fonctionnement des trajets vers la banlieue est décrit sur la page coursier Paris banlieue. Les [zones couvertes en Île-de-France](/zones/ile-de-france) y sont détaillées commune par commune.",
        ],
      },
      {
        heading: "Les erreurs qui font rater le délai annoncé",
        paragraphs: [
          "Le premier piège consiste à commander trop tard dans la journée. La plage de service s'arrête à 23h. Une commande passée tard le soir pour un trajet long vers la grande couronne peut ne plus être tenable, même si l'enlèvement en moins de 45 minutes reste possible. La confirmation de faisabilité existe précisément pour éviter cette déconvenue : elle vous dit si le créneau tient, avant que vous ne comptiez dessus.",
          "Le deuxième piège concerne l'adresse. Une adresse imprécise, un bâtiment avec plusieurs entrées, un destinataire absent à l'arrivée : chacun de ces imprévus ajoute du temps que personne n'avait prévu. Sur une course dédiée, le coursier n'a qu'un arrêt, donc pas de marge pour absorber un contretemps. Donnez un numéro de téléphone joignable pour le destinataire, et vérifiez que quelqu'un sera là pour réceptionner.",
          "Troisième erreur fréquente : confondre course dédiée et livraison mutualisée. Si vous commandez une course en pensant qu'elle sera groupée avec d'autres envois pour réduire le coût, vous serez déçu du prix. À l'inverse, si vous commandez une livraison groupée en espérant un délai serré, vous serez déçu du délai. Le choix entre les deux dépend de l'enjeu de l'envoi, et la page course dédiée ou tournée groupée pour entreprise aide à trancher selon votre cas.",
          "Quatrième erreur : négliger la nature du contenu. Un pli confidentiel ne se remet pas à n'importe qui, un prélèvement médical ne se transporte pas à température ambiante. Ces contraintes ne rallongent pas forcément le trajet, mais elles imposent une procédure de remise qui doit être prévue dès la commande. Si votre envoi est un document sensible, la page sur l'envoi d'un pli confidentiel à Paris précise le cadre.",
          "Enfin, un piège moins visible : croire que le délai affiché par un comparateur vaut engagement. Seul le prestataire qui prend la course peut confirmer un horaire. Un devis générique ne dit rien de la disponibilité réelle à l'instant où vous commandez.",
        ],
      },
      {
        heading: "Le délai que personne ne mesure : le temps entre votre décision et votre commande",
        paragraphs: [
          "Voici un point que peu de prestataires mettent en avant. Le délai qui compte le plus dans une urgence n'est pas celui du trajet, c'est celui qui sépare le moment où vous savez qu'il faut envoyer quelque chose du moment où la course est réellement lancée. Un coursier peut mettre moins de 45 minutes à arriver, encore faut-il avoir commandé. Et entre la découverte du besoin et la commande, il y a souvent une recherche de prestataire, un échange de mails, une attente de devis, une validation interne.",
          "Sur ce plan, la mécanique de One Connexion réduit l'écart : vous entrez vos deux adresses, le prix s'affiche immédiatement, sans inscription. Pour un compte entreprise, l'ouverture se fait en quelques minutes et chaque service ou site peut disposer du sien avec le même SIRET, avec un suivi centralisé de toutes les courses et un paiement sur facture à 30 jours. L'intérêt n'est pas commercial, il est temporel : moins de temps passé à commander, c'est plus de temps gagné sur le délai global.",
          "Cette distinction change la façon de comparer deux offres. Un prestataire qui annonce une livraison en une heure mais vous fait attendre un devis pendant trente minutes est plus lent, en pratique, qu'un prestataire qui annonce une heure et demie et prend la course en trois clics. Le délai qui vous intéresse court à partir de votre besoin, pas à partir de la validation du bon de commande.",
          "Un détail concret va dans le même sens : la facture avec TVA détaillée part par e-mail à la livraison. Personne n'a besoin de relancer la comptabilité pour clôturer le dossier, ce qui compte quand une course s'insère dans une journée déjà chargée. Pour les structures qui gèrent aussi des rendez-vous en parallèle, des outils comme [Kalenai](https://kalenai.eu/), une plateforme de prise de rendez-vous en ligne avec agenda synchronisé et rappels automatiques, répondent à une logique voisine : supprimer les allers-retours qui grignotent le temps avant même que le service ne commence.",
        ],
      },
      {
        heading: "Ce qui fait vraiment varier le délai, zone par zone",
        paragraphs: [
          "À Paris intramuros, le deux-roues est le moyen le plus fiable pour tenir un créneau serré. Les rues étroites, les sens uniques et les embouteillages rendent l'utilitaire imprévisible. Un scooter ou une moto se faufile et garde une vitesse moyenne plus stable. C'est la raison pour laquelle les formules les plus rapides sont réalistes en intra-muros.",
          "En petite couronne, le trajet reste court mais la circulation change de nature : axes plus larges, entrées de ville saturées aux heures de pointe. Le deux-roues ou la moto routière selon la distance permettent de tenir les formules Urgent et Super dans de bonnes conditions.",
          "En grande couronne, la distance prend le dessus. Un trajet vers le 77 ou le 95 implique plus de kilomètres, donc un temps incompressible que la formule ne peut pas effacer. La moto routière est adaptée, mais il faut accepter que la formule Super soit plus difficile à tenir sur les destinations les plus éloignées. La confirmation de faisabilité joue ici son rôle : elle vous dit si le créneau est réaliste pour votre trajet précis.",
          "Les plateformes aéroportuaires, Roissy et Orly, forment un cas à part. Les accès sont contraints, les contrôles nombreux, et le temps d'accès au point de remise peut dépasser le temps de trajet routier. Prévoyez une marge si votre destinataire est situé côté zone réservée.",
          "Une limite à admettre clairement : aucun prestataire sérieux ne peut garantir un délai à la minute près sur un trajet soumis à la circulation francilienne. Ce qui peut être garanti, c'est un engagement de formule et une confirmation de faisabilité avant le départ. Le reste relève de l'aléa routier, et il vaut mieux le savoir avant de promettre un horaire à votre propre client.",
        ],
      },
    ],
    faq: [
      {
        question: "Combien de temps met un coursier express pour livrer en Île-de-France si je commande maintenant ?",
        answer:
          "L'enlèvement se fait en moins de 45 minutes, 7j/7 de 8h à 23h, sous réserve de disponibilité confirmée au moment de la commande. Ensuite, la livraison dépend de la formule : sous 3 h en Normal, sous 1 h 30 en Urgent, sous 1 h en Super. La faisabilité est confirmée avant que la course ne démarre.",
      },
      {
        question: "Le délai de livraison inclut-il le temps d'enlèvement ?",
        answer:
          "Non. Le délai de livraison court à partir de l'enlèvement. Le temps total pour le client correspond donc au temps de prise en charge, moins de 45 minutes, plus le délai de la formule choisie. C'est pourquoi il faut toujours préciser la formule quand on compare deux offres.",
      },
      {
        question: "La zone change-t-elle le délai ?",
        answer:
          "Oui, par le temps de trajet. Paris intramuros se traite en deux-roues, ce qui tient bien les créneaux serrés. La petite couronne reste rapide mais subit les entrées de ville aux heures de pointe. La grande couronne, Roissy et Orly imposent des distances plus longues, donc un temps incompressible que la formule ne peut pas supprimer.",
      },
      {
        question: "Que se passe-t-il si le créneau demandé n'est pas tenable ?",
        answer:
          "La faisabilité et le prix sont confirmés avant d'engager la course. Si le créneau n'est pas réaliste pour votre trajet, vous le savez avant le départ et pouvez ajuster la formule ou l'horaire. C'est plus utile que de découvrir le retard à l'arrivée.",
      },
      {
        question: "Puis-je envoyer un colis volumineux ou lourd en express ?",
        answer:
          "La course express prend en charge un colis jusqu'à 18 kg. Au-delà, il faut en parler au moment de la commande pour vérifier la faisabilité avec le véhicule adapté. Le poids ne change pas la logique de délai, mais il peut changer le véhicule mobilisé.",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-11-11",
  },
  {
    slug: "coursier-ehpad-logistique-des-soins",
    title: "Coursier pour EHPAD : organiser les transports liés aux soins",
    h1: "Coursier pour EHPAD : ce qui doit être transporté, et ce qui ne l'est plus",
    seoTitle: "Coursier EHPAD : prélèvements, matériel et documents",
    description:
      "Coursier pour EHPAD en Île-de-France : prélèvements, matériel de soin et documents à faire transporter, et les déplacements que la téléexpertise permet d'éviter.",
    summary:
      "Prélèvements, matériel de soin, documents : ce qu'un EHPAD fait transporter par coursier, comment préparer la course, et ce que la téléexpertise évite de déplacer.",
    intro:
      "Un EHPAD fait circuler chaque semaine des prélèvements, du matériel de soin et des documents entre l'établissement, le laboratoire, les fournisseurs et les familles. Ce guide fait le tri : ce qui demande une course, comment la préparer, et les déplacements qu'il est désormais possible d'éviter, à commencer par certains transports de résidents vers un spécialiste.",
    sections: [
      {
        heading: "Ce qu'un EHPAD fait transporter",
        paragraphs: [
          "Les envois d'un établissement se rangent en trois familles, qui n'ont ni les mêmes délais ni les mêmes précautions. Les identifier évite de commander une course urgente pour un envoi qui pouvait attendre, ou l'inverse.",
        ],
        list: [
          "Les prélèvements : tubes de sang, flacons, écouvillons à remettre au laboratoire dans leur délai de stabilité. C'est l'envoi le plus contraint, détaillé dans notre guide du [transport de prélèvements médicaux](/guides/transport-de-prelevements-medicaux).",
          "Le matériel de soin : pansements, consommables, petit matériel en rupture, pièce d'un appareil. L'urgence dépend du stock restant dans l'établissement.",
          "Les documents : dossiers d'admission, pièces administratives, contrats à remettre contre signature. Pour ceux qui ne doivent passer que par leur destinataire, voyez le guide du [pli confidentiel](/guides/envoyer-un-pli-confidentiel-paris).",
        ],
      },
      {
        heading: "Préparer une course depuis l'établissement",
        paragraphs: [
          "Dans un EHPAD, le temps perdu se situe rarement sur la route : il se situe à l'accueil, quand le coursier ne sait pas à qui s'adresser ni où le colis l'attend. Quelques informations à la commande suffisent :",
        ],
        list: [
          "Le point d'enlèvement précis : accueil, infirmerie ou salle de soins, avec l'étage et les horaires d'ouverture.",
          "Le nom d'un soignant joignable sur place, et celui du service de réception côté destinataire.",
          "L'heure limite d'arrivée réelle, par exemple la dernière réception du laboratoire.",
          "La température de conservation, s'il y en a une : le contenant isotherme est convenu à la commande.",
          "Le nombre de colis, pour vérifier la remise complète.",
        ],
        table: {
          head: ["Zone", "Normal 3 h", "Urgent 1 h 30", "Super 1 h"],
          rows: [
            ["Paris", "28 €", "42 €", "56 €"],
            ["Petite couronne (dès)", "39 €", "58,50 €", "78 €"],
          ],
          note: "Prix par course, TTC (TVA 20 % comprise). Petite couronne : 8 km de route compris. Grande couronne : prix selon la distance, affiché avant la commande. Le prix ne dépend pas du contenu, jusqu'à 18 kg.",
        },
      },
      {
        heading: "Ce qui ne se déplace plus : l'avis spécialisé sur une plaie",
        paragraphs: [
          "Le transport le plus lourd pour un EHPAD n'est pas celui d'un colis : c'est celui d'un résident. Une escarre ou un ulcère qui n'évolue pas malgré les pansements demande l'avis d'un spécialiste, et cet avis supposait jusqu'ici un rendez-vous éloigné, un transport sanitaire et une demi-journée fatigante pour une personne fragile.",
          "La téléexpertise change cette équation : c'est le dossier qui voyage, pas le patient. Depuis l'avenant 9 à la convention médicale, applicable au 1er avril 2022, elle est un acte reconnu et pris en charge par l'Assurance Maladie. Une plateforme comme EIZOR est spécialisée dans la [téléexpertise des plaies](https://eizor.fr/) : l'infirmière ou le médecin coordonnateur envoie la photo de la plaie et le contexte clinique depuis la chambre du résident, et un médecin expert renvoie un avis structuré, avec le protocole de soin et l'ordonnance.",
          "Les deux logiques se complètent. L'avis arrive sans déplacement, mais il se traduit souvent par un besoin matériel : un type de pansement que l'établissement n'a pas en stock, un prélèvement à porter au laboratoire. Le résident reste dans sa chambre, et seul ce qui doit réellement circuler prend la route.",
        ],
      },
      {
        heading: "Course ponctuelle ou tournée régulière",
        paragraphs: [
          "Pour un besoin imprévu (un prélèvement hors tournée du laboratoire, un consommable en rupture), la course dédiée est la plus adaptée : le coursier part de l'établissement et va directement chez le destinataire, sans arrêt intermédiaire, et la remise est horodatée avec le nom du réceptionnaire. Le service fonctionne 7j/7, de 8h à 23h.",
          "Pour des envois qui reviennent à jours fixes, une tournée régulière avec des heures de passage convenues est plus économique, et un [compte entreprise](/services/compte-entreprise) regroupe les courses sur des factures à régler sous 30 jours. Le détail des engagements figure sur la page de notre service de [transport médical](/services/transport-medical).",
        ],
      },
    ],
    faq: [
      {
        question: "Un coursier peut-il venir chercher un prélèvement le week-end ?",
        answer:
          "Oui. Le service fonctionne 7j/7, de 8h à 23h, dimanche compris. Vérifiez avant de commander que le laboratoire destinataire réceptionne bien ce jour-là.",
      },
      {
        question: "Qui prépare le colis ?",
        answer:
          "L'établissement. Le coursier transporte le colis fermé, tel qu'il lui est remis ; pour un prélèvement, le conditionnement suit les consignes du laboratoire destinataire.",
      },
      {
        question: "Transportez-vous des résidents ou des patients ?",
        answer:
          "Non. Nous transportons des plis et des colis jusqu'à 18 kg, pas des personnes. Le transport d'un résident relève d'un transporteur sanitaire.",
      },
      {
        question: "Combien coûte une course entre un EHPAD et un laboratoire ?",
        answer:
          "Le prix d'une course classique, selon la zone et le délai : par exemple 28 € TTC en Normal (3 h) dans Paris. Le prix exact s'affiche avant de valider la commande.",
      },
      {
        question: "L'établissement peut-il régler sur facture ?",
        answer:
          "Oui, avec un compte entreprise : les courses sont suivies en ligne et les factures se règlent sous 30 jours. L'ouverture du compte est immédiate.",
      },
    ],
    service: { href: "/services/transport-medical", label: "Transport médical" },
    published: "2026-11-11",
  },
  {
    slug: "coursier-transport-sang-refrigere",
    title: "Coursier pour le transport de sang réfrigéré : cadre, prix et délais",
    h1: "Coursier pour le transport de sang réfrigéré",
    seoTitle: "Coursier transport de sang réfrigéré : cadre, prix et délais.",
    description:
      "Coursier pour le transport de sang réfrigéré : plage de température, emballage UN3373, relevé, course dédiée et remise tracée. Dès 28 € TTC, 7j/7.",
    summary:
      "Transporter du sang réfrigéré par coursier : ce qu'il faut préciser à la commande, qui prépare le colis, quel délai choisir et pourquoi une course dédiée.",
    lead: {
      roles:
        "Ce guide couvre le sang et les prélèvements réfrigérés à destination d'un laboratoire. L'offre globale de santé est sur la page [transport médical](/services/transport-medical), et les prélèvements sanguins ont leur page dédiée : [prélèvements sanguins](/services/transport-prelevements-sang).",
      points: [
        "Le délai se choisit selon le temps de stabilité restant : Normal sous 3 h, Urgent sous 1 h 30, Super sous 1 h.",
        "Le relevé de température est joint sur demande, lorsque le protocole du laboratoire l'exige.",
        "Service 7 j/7. Dès 28 € TTC à Paris.",
      ],
    },
    sections: [
      {
        heading: "Transport de sang réfrigéré : de quoi parle-t-on",
        paragraphs: [
          "Le sang réfrigéré désigne ici les prélèvements et échantillons biologiques qui doivent rester au frais pendant le trajet : tubes de prélèvement, petits flacons, échantillons destinés à un laboratoire d'analyses. Ce n'est pas un colis ordinaire.",
          "Deux paramètres commandent tout le reste :",
        ],
        list: [
          "le délai de stabilité de l'échantillon ;",
          "la température de conservation demandée.",
        ],
        after: [
          "Ces deux paramètres sont fixés par le laboratoire destinataire, pas par le transporteur. Le rôle de la course est de les respecter, en limitant le temps de trajet et les manipulations.",
          "Pour cadrer les trois pages : ce guide concerne le sang réfrigéré vers un laboratoire, la page [transport médical](/services/transport-medical) présente l'offre de santé globale, et la page [prélèvements sanguins](/services/transport-prelevements-sang) est dédiée aux prélèvements.",
          "Pour des produits sanguins labiles destinés à un établissement de transfusion, appelez-nous avant de commander : nous vous confirmerons si l'envoi entre dans notre périmètre.",
        ],
      },
      {
        heading: "Les informations à donner à la commande",
        paragraphs: [
          "La plupart des retards ou des échantillons refusés viennent d'une information manquante au moment de la commande. Transmettez au minimum :",
        ],
        list: [
          "Le nom du laboratoire ou du service destinataire, et celui de la personne à qui remettre le colis.",
          "L'heure limite d'arrivée, déterminée par le délai de stabilité de l'échantillon.",
          "La température de conservation demandée et la plage acceptée par le laboratoire.",
          "Le nombre de colis et leur taille approximative, pour choisir le contenant isotherme.",
          "Un contact joignable à l'enlèvement comme à la remise.",
          "Si le protocole l'exige, la demande d'un relevé de température joint à la course.",
        ],
      },
      {
        heading: "Conditionnement : qui fait quoi",
        paragraphs: [
          "L'expéditeur prépare le colis, selon les consignes du laboratoire destinataire. Pour des échantillons biologiques, ces consignes reprennent souvent la référence UN3373, utilisée pour les envois de catégorie B : récipient étanche, emballage secondaire étanche avec absorbant, emballage extérieur rigide et étiqueté. C'est au laboratoire de confirmer la catégorie de son envoi ; le guide ne remplace pas ses procédures.",
          "Le coursier transporte le colis fermé, tel qu'il lui est remis, dans le sens indiqué, sans l'ouvrir et sans en vérifier le contenu. Son rôle commence à la prise en charge et finit à la remise, pas à la préparation du colis. Si un conditionnement vous paraît insuffisant pour la durée du trajet, dites-le avant la commande plutôt que de compter sur la course pour rattraper l'écart.",
        ],
      },
      {
        heading: "Choisir le délai selon le temps de stabilité",
        paragraphs: [
          "La prise en charge se fait en moins de 45 minutes, 7 jours sur 7 de 8 h à 23 h, sous réserve de disponibilité au moment de la commande. La livraison suit la formule choisie. Pour un prélèvement, c'est le délai de stabilité qui décide de la formule, et non l'inverse.",
        ],
        table: {
          prose: true,
          head: ["Formule", "Délai de livraison", "Prix Paris TTC"],
          rows: [
            ["Normal", "Sous 3 h", "28 € TTC"],
            ["Urgent", "Sous 1 h 30", "42 € TTC"],
            ["Super", "Sous 1 h", "56 € TTC"],
          ],
        },
        after: [
          "En petite couronne, une course démarre à 39 € TTC en Normal, avec 8 km de route compris. Les suppléments au kilomètre et les prix en grande couronne s'affichent avant la commande : voyez la grille complète sur la page [Tarifs](/tarifs). Les prix sont TTC, TVA 20 % comprise.",
        ],
      },
      {
        heading: "Pourquoi une course dédiée",
        paragraphs: [
          "Pour un échantillon sensible à la température, chaque arrêt compte. En course dédiée, le coursier part de votre adresse et va directement au laboratoire, sans passer chez un autre client. Le colis n'est ni regroupé avec d'autres envois, ni déposé en route. Voyez notre [transport médical par coursier dédié](/services/transport-medical).",
          "Une tournée groupée reste possible pour des envois sans heure limite. Son ordre d'arrêts rend cependant l'heure d'arrivée moins prévisible. Pour un prélèvement dont l'heure limite est fixée par le laboratoire, la course dédiée donne un délai que vous pouvez vérifier avant de commander. Le principe est détaillé dans notre guide sur la [course dédiée coursier](/guides/course-dediee-coursier).",
        ],
      },
      {
        heading: "Preuve de remise et traçabilité",
        paragraphs: [
          "L'heure de prise en charge est enregistrée et l'avancement de la course est consultable en ligne. La remise se fait en main propre au service ou à la personne désignés, avec le nom du réceptionnaire et l'heure de remise. Ces informations restent consultables dans votre espace.",
          "Ce justificatif permet de reconstituer le trajet, de la prise en charge à la remise, si le laboratoire pose une question sur un échantillon. Il ne remplace ni les données de traçabilité que le laboratoire tient de son côté, ni les procédures internes de vos analyses.",
        ],
      },
    ],
    faq: [
      {
        question: "Pouvez-vous transporter du sang réfrigéré ?",
        answer:
          "Oui, en course dédiée, dans un contenant isotherme convenu à la commande. Indiquez la température et le délai de stabilité fixés par le laboratoire : nous confirmons la faisabilité avant d'engager la course.",
      },
      {
        question: "Qui prépare le colis ?",
        answer:
          "L'expéditeur prépare et conditionne le colis, selon les consignes du laboratoire destinataire. Le coursier le transporte fermé, sans l'ouvrir pendant le trajet.",
      },
      {
        question: "Peut-on obtenir un relevé de température ?",
        answer:
          "Oui, sur demande, lorsque le protocole du laboratoire l'exige. Il n'est pas joint systématiquement à chaque course : précisez-le au moment de la commande.",
      },
      {
        question: "Transportez-vous des produits sanguins pour un établissement de transfusion ?",
        answer:
          "Pour ces produits sanguins labiles, appelez-nous avant de commander. Nous vous confirmerons si l'envoi entre dans notre périmètre et s'il est faisable, avant d'engager la course.",
      },
      {
        question: "Quel délai prévoir pour un prélèvement ?",
        answer:
          "La prise en charge se fait en moins de 45 minutes, 7j/7 de 8h à 23h, sous réserve de disponibilité. La livraison suit la formule : sous 3 h, 1 h 30 ou 1 h.",
      },
      {
        question: "Comment choisir entre Normal, Urgent et Super ?",
        answer:
          "Selon le temps de stabilité restant de l'échantillon : Normal sous 3 h, Urgent sous 1 h 30, Super sous 1 h. C'est le laboratoire destinataire qui fixe les paramètres à respecter.",
      },
      {
        question: "Quels sont les prix à Paris ?",
        answer:
          "Normal : 28 € TTC. Urgent : 42 € TTC. Super : 56 € TTC. La grille complète, par zone et par délai, est sur la page [Tarifs](/tarifs).",
      },
    ],
    faqHeading: true,
    sources: [
      "Grille de prix Paris, petite et grande couronne par délai : page [Tarifs](/tarifs) d'One Connexion.",
      "Offre globale de transport médical : page [transport médical](/services/transport-medical).",
      "Page dédiée aux prélèvements sanguins : [prélèvements sanguins](/services/transport-prelevements-sang).",
    ],
    service: { href: "/services/transport-prelevements-sang", label: "Transport de prélèvements sanguins" },
    published: "2026-11-12",
    modified: "2026-12-29",
  },
  {
    slug: "fideliser-clients-commerce-livraison-express",
    title: "Commerçants : fidéliser ses clients grâce à la livraison express",
    h1: "Fidéliser ses clients quand on est commerçant : carte de fidélité et livraison express",
    seoTitle: "Fidéliser ses clients en commerce : outils et livraison",
    description:
      "Commerçant de proximité : comment faire revenir vos clients avec une carte de fidélité numérique, des avis Google et une livraison express fiable à Paris.",
    summary:
      "Carte de fidélité numérique, suivi des clients et avis Google d'un côté, livraison express fiable de l'autre : les leviers d'un commerce de proximité pour faire revenir ses clients.",
    intro:
      "Un client satisfait ne revient pas par hasard. Il revient parce que le commerçant lui a donné une raison de le faire : un avantage simple à utiliser, un contact au bon moment et, de plus en plus, une livraison qui tient ses délais. Voici les leviers à combiner quand on tient un restaurant, un salon, une boulangerie ou une boutique.",
    sections: [
      {
        heading: "Une carte de fidélité que le client a déjà dans sa poche",
        paragraphs: [
          "Le frein classique des cartes de fidélité tient à leur support : la carte en carton se perd, l'application à installer reste souvent vide. La solution qui s'impose consiste à ranger la carte dans le portefeuille numérique du téléphone, Apple Wallet ou Google Wallet, sans application à télécharger.",
          "C'est le principe de [easywebstudio.fr](https://easywebstudio.fr), une plateforme française pensée pour les commerçants de proximité : le client ajoute la carte à son Wallet, puis cumule des tampons ou des points à chaque passage. Le commerçant garde la main sur la récompense, ce qui lui permet de la calibrer selon sa marge.",
        ],
      },
      {
        heading: "Suivre ses clients et relancer ceux qui s'éloignent",
        paragraphs: [
          "Fidéliser suppose de savoir qui revient et qui a disparu. Un outil de CRM client répond à cette question : il met en évidence les clients les plus assidus, pour les remercier, et ceux qui ne sont pas revenus depuis plusieurs semaines, pour leur envoyer une notification au bon moment.",
          "Pour les commerçants qui ont plusieurs points de vente, la même logique s'applique établissement par établissement. Avant de choisir un outil, vérifiez qu'il gère plusieurs établissements et demandez un essai pour le tester avant de vous engager.",
        ],
        list: [
          "Remercier les clients les plus fidèles par un avantage ciblé.",
          "Relancer les clients inactifs avec une notification plutôt qu'une promotion générale.",
          "Mesurer ce qui fonctionne avant d'élargir l'opération à tous les établissements.",
        ],
      },
      {
        heading: "Les avis Google : la fidélité qui travaille pour vous",
        paragraphs: [
          "Un client fidèle est aussi le meilleur ambassadeur d'un commerce. Les avis Google pèsent sur la visibilité locale et sur la décision d'un nouveau client qui compare deux adresses. Plutôt que de les attendre, on peut les solliciter au bon moment, à la sortie de la caisse, avec un geste simple.",
          "Certaines formules, comme le plan Business de [easywebstudio.fr](https://easywebstudio.fr), proposent un mini-jeu, la Roue de la Chance, pour encourager le client à laisser un avis. Quel que soit l'outil retenu, respectez les règles de la plateforme d'avis et ne conditionnez jamais la récompense à une note positive.",
        ],
      },
      {
        heading: "La livraison express : tenir sa promesse jusqu'à la remise",
        paragraphs: [
          "Pour un commerce qui livre, la fidélité se joue aussi sur le dernier kilomètre. Un colis en retard, une commande abîmée ou un coursier injoignable effacent en une fois les efforts d'une carte de fidélité. La livraison est un moment de contact avec le client : elle mérite la même attention que le comptoir.",
          "Pour les envois urgents d'un commerce ou d'une entreprise à Paris et en Île-de-France, une course dédiée ou une [livraison le jour même](/guides/livraison-le-jour-meme-entreprise) permet de maîtriser le créneau et de suivre l'avancement. Avant de choisir, comparez les [formules de délai](/guides/delai-formules-coursier-express) et consultez la [grille tarifaire](/tarifs) : le prix est affiché avant de commander.",
        ],
      },
    ],
    faq: [
      {
        question: "Faut-il une application pour une carte de fidélité numérique ?",
        answer:
          "Non, pas nécessairement. Des solutions comme [easywebstudio.fr](https://easywebstudio.fr) ajoutent la carte directement à Apple Wallet ou Google Wallet, sans application à installer pour le client.",
      },
      {
        question: "Comment savoir quels clients ne reviennent plus ?",
        answer:
          "Un outil de CRM client liste les clients les plus fidèles et ceux qui n'ont pas reparu depuis un certain temps. Vous pouvez ensuite leur envoyer une notification ciblée.",
      },
      {
        question: "Peut-on offrir une récompense en échange d'un avis Google ?",
        answer:
          "Solliciter un avis est possible, mais la récompense ne doit jamais dépendre de la note donnée. Renseignez-vous sur les règles de la plateforme avant de lancer une opération.",
      },
      {
        question: "Comment livrer rapidement un client à Paris ?",
        answer:
          "Par une course dédiée ou une [livraison le jour même](/guides/livraison-le-jour-meme-entreprise). Le prix est affiché avant la commande sur la [grille tarifaire](/tarifs).",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-11-13",
  },
  {
    slug: "course-dediee-ou-tournee-groupee-entreprise-idf",
    title: "Course dédiée ou tournée groupée : comment choisir pour votre entreprise",
    h1: "Course dédiée ou tournée groupée : comment choisir",
    seoTitle: "Course dédiée ou tournée groupée : comment choisir en Île-de-France",
    description:
      "Course dédiée ou tournée groupée pour votre entreprise en Île-de-France : le critère de décision, le comparatif et les erreurs à éviter.",
    summary:
      "Comment trancher entre une course dédiée et une tournée groupée : la tolérance à l'attente de l'envoi, pas seulement le volume.",
    intro:
      "Choisir entre une course dédiée et une tournée groupée pour votre entreprise en Île-de-France revient à trancher une question simple : votre envoi supporte-t-il d'attendre, ou non ? La course dédiée mobilise un coursier pour un seul pli, sans détour, avec un enlèvement en moins de 45 minutes et une livraison directe. La tournée groupée rassemble plusieurs envois sur un même parcours, ce qui change le coût comme le délai. Le reste, ce sont des arbitrages de volume, de criticité et d'organisation interne qu'il faut poser noir sur blanc avant de commander.",
    sections: [
      {
        heading: "Course dédiée ou tournée groupée : la réponse en deux lignes",
        paragraphs: [
          "La course dédiée convient à un envoi unique qui ne peut pas attendre ni partager son trajet avec un autre colis. La tournée groupée convient à un flux de plusieurs envois à faire circuler dans la même journée ou la même semaine, quand aucun d'eux ne porte d'enjeu de délai à la minute.",
          "Cette distinction paraît évidente sur le papier. Dans la pratique, beaucoup d'entreprises commandent des courses dédiées pour des envois qui auraient très bien supporté une tournée, et inversement, groupent des plis qui n'auraient jamais dû attendre. Le coût de la mauvaise décision se lit rarement sur la facture du coursier : il se lit dans un dossier arrivé trop tard au tribunal, un prélèvement dégradé, ou une journée de production bloquée par une pièce manquante.",
          "Chez oneconnexion, la course dédiée est le format de base : un coursier passe chercher votre pli en moins de 45 minutes et le porte directement à destination, sans autre arrêt en route, un principe que partage [La Sphère Digital](https://laspheredigital.com/), agence digitale créant sites internet, applications web, CRM et intégrations IA. La tournée régulière existe aussi, sous une autre logique : un coordinateur dédié organise vos flux récurrents, avec des coursiers affectés à des navettes inter-sites. Ce sont deux réponses à deux problèmes différents.",
        ],
      },
      {
        heading: "La course dédiée : un envoi, un coursier, aucun détour",
        paragraphs: [
          "Le mécanisme est linéaire. Vous saisissez deux adresses, le prix exact s'affiche immédiatement, sans inscription. Un coursier est déclenché, récupère le pli sur le lieu d'enlèvement, puis le dépose chez le destinataire. Aucun autre ramassage ne s'intercale. La course est couverte du départ à la remise, et chaque étape reste visible en ligne.",
          "Ce format s'applique quand la nature de l'envoi impose l'exclusivité. Un pli juridique remis en main propre à un notaire ou à un huissier ne passe que par une seule paire de mains, celle du coursier, et vous recevez l'heure exacte du dépôt. Un prélèvement sanguin destiné à un plateau technique doit respecter un délai de stabilité fixé par le laboratoire, ce qui interdit d'ajouter des arrêts imprévus. Une pièce d'automate qui bloque une chaîne d'analyse n'a pas de deuxième chance dans la journée.",
          "Le prix de la course dédiée se calcule à partir des deux adresses, et l'offre parisienne démarre à 28 € TTC. La facture est émise pour chaque course, avec la TVA détaillée, envoyée par e-mail à la livraison. Pour les entreprises, le paiement peut se faire par carte via Stripe ou en facture à 30 jours.",
        ],
      },
      {
        heading: "La tournée groupée : plusieurs envois, un parcours ordonné",
        paragraphs: [
          "La tournée groupée inverse la logique. Un coursier ou un véhicule enchaîne plusieurs points d'enlèvement et de livraison sur un trajet construit à l'avance. L'ordre de passage détermine qui reçoit en premier, qui attend, et combien de temps chaque envoi reste immobilisé.",
          "Ce format suppose que vous connaissiez vos flux. Une entreprise qui expédie chaque matin des documents vers trois sites différents, ou qui récupère des échantillons dans plusieurs cabinets pour les regrouper vers un même laboratoire, a de quoi construire une tournée. Une entreprise qui envoie un pli par semaine n'a rien à grouper.",
          "La tournée régulière, telle que la propose oneconnexion, s'appuie sur un coordinateur dédié et des coursiers affectés à vos flux récurrents. Elle vise les navettes inter-sites et les organisations logistiques sur-mesure, pas l'urgence ponctuelle. C'est un dispositif d'organisation, pas un bouton de commande instantanée.",
        ],
      },
      {
        heading: "Les étapes concrètes pour trancher",
        paragraphs: [
          "Quatre questions suffisent à orienter le choix. Notez les réponses pour chaque envoi, pas pour l'entreprise en général.",
        ],
        list: [
          "Listez vos envois de la semaine passée, avec leur nature et leur délai impératif.",
          "Séparez ceux qui ne supportent aucun arrêt de ceux qui peuvent attendre quelques heures.",
          "Comptez les envois qui partent vers une même zone ou un même destinataire.",
          "Vérifiez si un envoi critique peut voyager avec d'autres sans risque de dégradation.",
          "Confrontez le résultat à votre budget coursier réel, pas à celui que vous imaginez.",
        ],
      },
      {
        heading: "Tableau comparatif : course dédiée contre tournée groupée",
        paragraphs: [
          "Le tableau compare les critères observables. Il ne dit pas qu'une formule est meilleure : il dit que les deux ne répondent pas à la même question.",
        ],
        table: {
          prose: true,
          head: ["Critère", "Course dédiée", "Tournée groupée"],
          rows: [
            ["Nombre d'envois par trajet", "Un seul", "Plusieurs, répartis sur le parcours"],
            ["Délai d'enlèvement", "Moins de 45 minutes", "Dépend de la position dans la tournée"],
            ["Trajet", "Direct du point A au point B", "Ordre de passage défini à l'avance"],
            ["Mélange avec d'autres plis", "Aucun", "Oui, plusieurs envois cohabitent"],
            ["Pertinence pour un pli juridique", "Adaptée : remise en main propre, heure de dépôt", "Risquée : attente possible avant remise"],
            ["Pertinence pour un prélèvement", "Adaptée si le délai de stabilité est court", "À éviter si le délai est serré"],
            ["Pertinence pour du matériel fragile", "Adaptée : un seul envoi à caler", "Dépend du calage et des manipulations"],
            ["Volume adapté", "Ponctuel ou faible", "Récurrent et prévisible"],
            ["Organisation en amont", "Aucune : deux adresses suffisent", "Nécessite un planning et un coordinateur"],
            ["Suivi", "En direct, étape par étape", "Suivi de tournée, plusieurs points"],
            ["Facturation", "Une facture par course", "Facturation liée au dispositif"],
            ["Prix", "Affiché avant commande selon les adresses, à partir de 28 € TTC à Paris", "Sur devis selon l'organisation"],
          ],
        },
      },
      {
        heading: "Les erreurs qui coûtent cher",
        paragraphs: [
          "La première erreur consiste à grouper un envoi qui ne supporte pas l'attente. Un pli qui doit être déposé avant la fermeture d'un greffe n'a rien à faire en troisième position sur une tournée. Le temps gagné sur le coût se paie en retard, et un retard de dépôt ne se rattrape pas.",
          "La deuxième erreur est inverse : commander une course dédiée pour chaque petit envoi d'une journée chargée. Une entreprise qui expédie quinze documents vers le même quartier dans la matinée multiplie les trajets et les factures sans gagner de temps utile, parce qu'aucun de ces envois n'avait d'échéance à la minute.",
          "Troisième piège : confondre tournée groupée et ramassage improvisé. Une tournée se construit sur des flux connus. Si vous ne pouvez pas dire à l'avance quels envois partent et vers où, vous n'avez pas de tournée, vous avez une course dédiée mal étiquetée.",
          "Quatrième erreur, plus discrète : négliger les conditions de transport dans le choix du format. Un contenant isotherme pour un prélèvement, un calage pour une pièce d'automate, un top-case verrouillé pour du matériel fragile : ces précautions se décident à la commande, pas après. Une tournée qui mélange un échantillon thermosensible et un colis lourd dans le même véhicule sans organisation pose un problème que le prix ne compense pas.",
          "Cinquième point, celui que personne n'écrit dans les comparatifs : le format choisi doit être tenable par votre équipe interne. Si la personne qui prépare les envois ne peut pas tenir un planning de tournée à jour, la tournée échouera. Mieux vaut une course dédiée commandée au fil de l'eau qu'une tournée mal alimentée.",
        ],
      },
      {
        heading: "Le vrai critère n'est pas le volume, c'est la tolérance à l'attente",
        paragraphs: [
          "La plupart des comparatifs classent les envois par volume : peu d'envois, course dédiée ; beaucoup d'envois, tournée. Ce raisonnement passe à côté de l'essentiel. Le volume détermine le coût, la tolérance à l'attente détermine la faisabilité.",
          "Prenez deux entreprises avec le même volume quotidien. La première expédie des contrats à signer chez des clients, sans échéance à l'heure près. La seconde achemine des prélèvements vers un plateau technique avec un délai de stabilité court. Les deux ont cinq envois par jour. La première peut construire une tournée sans risque. La seconde ne le peut pas, parce qu'un prélèvement qui attend deux heures dans un top-case pendant que le coursier termine sa tournée n'arrive pas dans les mêmes conditions qu'un prélèvement parti directement.",
          "Le critère de décision tient donc en une question posée à chaque envoi : si cet envoi attend deux heures de plus, que se passe-t-il ? Si la réponse est « rien », il peut rejoindre une tournée. Si la réponse est « le dossier est refusé », « l'analyse est à refaire » ou « la production s'arrête », il part en course dédiée, quel que soit le volume du jour.",
          "Cette lecture a une conséquence pratique : la plupart des entreprises n'ont pas à choisir un format unique. Elles ont à trier leurs envois. Un service juridique et un service logistique d'une même société n'ont pas les mêmes contraintes, et imposer un format commun aux deux dégrade soit le délai, soit le budget.",
          "Un détail que peu d'organisations anticipent : le délai de stabilité d'un prélèvement n'est pas une donnée fixe. Il varie selon la nature de l'échantillon et les exigences du laboratoire destinataire. C'est vous qui le fixez, et c'est lui qui détermine si la course est réalisable. Une entreprise qui ne connaît pas ce délai pour ses propres envois ne peut pas arbitrer correctement entre les deux formats. La faisabilité se confirme avant d'engager, plutôt que d'accepter puis d'échouer.",
        ],
      },
      {
        heading: "Quand la tournée groupée devient un mauvais calcul",
        paragraphs: [
          "Il existe un cas où la tournée groupée coûte plus qu'elle ne rapporte, même sur des flux récurrents : quand le nombre de points de livraison dépasse ce qu'un seul parcours peut absorber dans la fenêtre utile. Une tournée qui enchaîne douze arrêts dans Paris intra-muros sur une matinée finit par livrer les derniers destinataires à une heure où ils ne sont plus là pour réceptionner. Le gain de coût se transforme en échecs de remise, en repassages, et en temps perdu pour tout le monde.",
          "La tournée suppose aussi une régularité réelle. Un flux qui varie fortement d'un jour à l'autre, avec des pics imprévisibles, se prête mal à un parcours figé. Dans ce cas, la course dédiée commandée à la demande reste plus souple, même si elle coûte plus cher à l'unité.",
          "Enfin, la tournée groupée n'est pas une solution d'urgence. Elle s'organise. Si votre besoin est de faire partir un pli dans l'heure, la question ne se pose même pas : c'est une course dédiée, avec un enlèvement en moins de 45 minutes et une livraison directe.",
          "Pour creuser les tarifs selon les configurations, la page sur le [prix d'un coursier express à Paris](/guides/prix-coursier-express-paris) détaille ce qui fait varier la facture. Et si votre problème est de savoir combien de temps prend réellement une livraison urgente en Île-de-France, la réponse se trouve dans le guide sur les [délais d'un coursier express en Île-de-France](/guides/delai-formules-coursier-express).",
        ],
      },
    ],
    faq: [
      {
        question: "Une tournée groupée est-elle toujours moins chère qu'une course dédiée ?",
        answer:
          "À l'unité, une tournée répartit le coût du trajet sur plusieurs envois, ce qui la rend généralement plus économique par colis. Mais ce calcul ne tient que si les envois supportent l'attente. Un envoi critique livré en retard par une tournée coûte plus cher qu'une course dédiée, parce que le retard lui-même a un coût pour l'entreprise.",
      },
      {
        question: "Puis-je mélanger envois urgents et non urgents sur une même tournée ?",
        answer:
          "Techniquement, un parcours peut inclure plusieurs envois de criticité différente. En pratique, l'envoi urgent passe en premier, et les autres attendent. Si l'attente dépasse ce que supporte l'envoi non urgent, ou si l'urgence impose un détour qui rallonge la tournée pour tous, il vaut mieux séparer les flux.",
      },
      {
        question: "Comment savoir si mon envoi supporte une tournée ?",
        answer:
          "Posez la question du délai de stabilité ou de l'échéance de remise. Si l'envoi doit arriver avant une heure précise, ou si sa nature impose une limite de temps (prélèvement, échantillon, pièce bloquante), il ne supporte pas l'attente d'une tournée. Dans le doute, la course dédiée reste la valeur sûre.",
      },
      {
        question: "La course dédiée est-elle réservée aux envois confidentiels ?",
        answer:
          "Non. La course dédiée convient à tout envoi qui ne peut pas partager son trajet : un pli juridique, un prélèvement, une pièce technique immobilisante, un colis fragile. La confidentialité est un motif parmi d'autres, pas le seul. Un envoi banal mais urgent relève aussi de la course dédiée.",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-11-17",
  },
  {
    slug: "coursier-tribunal-remise-document-urgence",
    title: "Coursier pour tribunal : remettre un document en urgence",
    h1: "Coursier pour tribunal : remettre un document dans les délais",
    seoTitle: "Coursier tribunal : déposer un document en urgence",
    description:
      "Coursier pour tribunal et cour d'appel : préparer la remise d'un document en urgence à Paris et en Île-de-France, choisir le délai et garder la preuve.",
    summary:
      "Remettre un document au greffe ou à un autre cabinet dans un délai court : préparation de la course, choix de la formule, horaires à vérifier et preuve de remise.",
    intro:
      "Un mémoire à déposer avant la fermeture du greffe, une pièce à remettre à un autre cabinet avant une audience : les délais judiciaires ne se négocient pas. Ce guide décrit comment organiser une course de remise de document en urgence, ce qu'il faut transmettre au coursier et ce qui reste à votre charge.",
    sections: [
      {
        heading: "Ce que recouvre une remise de document au tribunal",
        paragraphs: [
          "Dans la pratique, une remise de document au tribunal prend plusieurs formes : dépôt au greffe, remise à un service de la juridiction, transmission à un confrère ou à un avocat adverse dans un autre tribunal. Chaque cas a ses propres horaires et ses propres modalités d'accueil.",
          "Le coursier intervient sur le trajet et sur la remise. Il ne décide ni de la forme du dépôt, ni de l'acte à accomplir, ni du respect d'un délai de procédure. Ces points relèvent de votre conseil, qui connaît les règles applicables à votre dossier.",
        ],
      },
      {
        heading: "Vérifier l'heure limite avant de commander",
        paragraphs: [
          "L'heure limite compte plus que la distance. Un greffe ferme ses guichets à une heure fixe, parfois plus tôt que l'heure affichée sur son site pour les dépôts en présentiel. Avant de commander, vérifiez les horaires d'accueil du service concerné, le jour même, auprès de la juridiction ou de son site officiel.",
          "Une fois l'heure limite connue, comptez-la en partant de la fin : le délai choisi doit tenir la course jusqu'à la remise, sans marge sur la fermeture.",
        ],
      },
      {
        heading: "Préparer le document et les informations de course",
        paragraphs: [
          "Le document doit être prêt et complet au moment de l'enlèvement. Le coursier transporte le pli fermé tel qu'il lui est remis : il ne le relit pas et ne le complète pas.",
        ],
        list: [
          "Le nom de la juridiction ou du service, et l'adresse exacte du point de dépôt.",
          "La référence du dossier, pour retrouver la course dans votre facturation.",
          "Le nombre d'exemplaires et de pièces jointes, pour vérifier la remise complète.",
          "L'heure limite réelle de dépôt, et les contraintes d'accès (contrôle à l'entrée, badge, horaires de réception).",
          "Un numéro de téléphone joignable à l'enlèvement comme à la remise.",
        ],
      },
      {
        heading: "Choisir la formule : Normal, Urgent ou Super",
        paragraphs: [
          "Le délai se choisit selon l'échéance. Dans Paris, la formule Normal (remise sous 3 h) est à 28 € TTC, la formule Urgent (sous 1 h 30) à 42 € TTC et la formule Super (sous 1 h) à 56 € TTC. En petite couronne, le prix Normal part de 39 € TTC jusqu'à 8 km, puis 2 € TTC par km en plus. Le détail figure sur notre [grille tarifaire](/tarifs).",
          "La prise en charge se fait en moins de 45 minutes, 7 jours sur 7 de 8h à 23h, sous réserve de disponibilité au moment de la commande. Une échéance qui tombe après 23 h ou avant la prise en charge ne peut pas être tenue par une course immédiate : il faut anticiper la veille.",
        ],
      },
      {
        heading: "Garder la preuve de remise",
        paragraphs: [
          "La preuve de remise est ce qui justifie le dépôt. Pour chaque course, l'heure de prise en charge et l'heure de remise sont enregistrées, avec le nom de la personne qui a reçu le pli. Ces informations restent consultables dans votre espace en ligne.",
          "Conservez le numéro de course dans votre dossier. Si le greffe ou un confrère conteste la date de réception, c'est ce justificatif qui permet de reconstituer le trajet. Il ne remplace pas le récépissé ou l'accusé de dépôt que la juridiction peut délivrer de son côté.",
        ],
      },
      {
        heading: "Confier la course à un coursier dédié",
        paragraphs: [
          "Pour une pièce de procédure, la course dédiée est la plus adaptée : le coursier part de votre cabinet, va directement au point de dépôt et ne s'arrête pas chez un autre client. Une tournée groupée convient à des envois sans échéance, pas à un dépôt avant une heure fixe.",
          "Pour les cabinets et les études, le détail de notre offre figure sur la page [coursier avocat et notaire](/services/coursier-avocat-notaire). Pour les documents qui ne doivent être remis qu'à une personne nommée, lisez aussi le guide sur l'[envoi d'un pli confidentiel à Paris](/guides/envoyer-un-pli-confidentiel-paris).",
        ],
      },
      {
        heading: "Ce que la course ne couvre pas",
        paragraphs: [
          "Le coursier garantit le transport, le respect de la formule choisie et la preuve de remise. Il ne garantit pas que le greffe accepte le dépôt : une pièce incomplète, un mauvais service ou un accueil fermé peuvent bloquer la remise, même si la course est arrivée à temps.",
          "Si votre acte doit faire l'objet d'une signification ou d'une formalité particulière, comme une lettre recommandée avec accusé de réception, ces formalités restent à accomplir selon les règles qui vous sont applicables. En cas de doute, interrogez votre conseil avant de commander.",
        ],
      },
    ],
    faq: [
      {
        question: "Un coursier peut-il déposer un document au greffe à ma place ?",
        answer:
          "Oui, si la juridiction accepte le dépôt par un coursier et si le pli est complet. Vérifiez les modalités d'accueil du service avant de commander, car elles diffèrent selon les juridictions.",
      },
      {
        question: "Quel délai choisir pour une remise avant la fermeture d'un greffe ?",
        answer:
          "Partez de l'heure limite réelle de dépôt et choisissez la formule qui laisse une marge suffisante : Normal (3 h), Urgent (1 h 30) ou Super (1 h). Pour une échéance très serrée, appelez-nous avant de commander.",
      },
      {
        question: "Combien coûte une remise de document à Paris ?",
        answer:
          "Dans Paris, 28 € TTC en Normal (3 h), 42 € TTC en Urgent (1 h 30) et 56 € TTC en Super (1 h). Le prix ne dépend pas du nombre de pages, jusqu'à 18 kg.",
      },
      {
        question: "Comment prouver la date de remise ?",
        answer:
          "L'heure de prise en charge et l'heure de remise sont enregistrées, avec le nom de la personne qui reçoit le pli. Gardez le numéro de course dans votre dossier.",
      },
      {
        question: "Les courses sont-elles disponibles le dimanche ?",
        answer:
          "Oui, le service fonctionne 7 jours sur 7, de 8h à 23h. Mais un greffe est souvent fermé le dimanche : la remise doit être possible à l'ouverture de la juridiction.",
      },
    ],
    service: { href: "/services/coursier-avocat-notaire", label: "Coursier avocat et notaire" },
    published: "2026-11-26",
  },
  {
    slug: "meilleur-coursier-paris-2026",
    title: "Comparatif des coursiers à Paris en 2026 : critères de choix",
    breadcrumb: "Comparatif",
    h1: "Comparatif des meilleurs coursiers à Paris en 2026",
    seoTitle: "Meilleur coursier à Paris 2026 : comparatif et critères de choix",
    description:
      "Comparatif des coursiers à Paris en 2026 : délais réels, tarifs, traçabilité. Nos critères, les limites de chaque option, et notre place dans le tableau.",
    summary:
      "Cinq critères pour choisir un coursier à Paris : délai d'enlèvement, course dédiée, tarif TTC, traçabilité, interlocuteur. Le tableau, et les cas où nous ne sommes pas le bon choix.",
    intro:
      "Choisir un coursier à Paris, c'est comparer des offres qui ne publient pas les mêmes informations. Cette page pose cinq critères, les applique à quatre types d'acteurs, et dit aussi quand One Connexion n'est pas la bonne réponse.",
    sections: [
      {
        heading: "Comment ce comparatif est construit",
        paragraphs: [
          "Nous avons retenu cinq critères et posé les mêmes questions à chaque type d'acteur : délai d'enlèvement, course dédiée ou regroupée, tarif TTC affiché avant la commande, suivi et preuve de remise, facturation entreprise. Les tarifs sont exprimés TTC, et la date de mise à jour de la page figure sous le tableau.",
          "One Connexion figure dans le tableau comme une option parmi les autres. Quand une information n'est pas publiée par un acteur, nous ne l'estimons pas : la case l'indique. Et la page dit aussi dans quels cas notre service n'est pas le bon choix.",
        ],
      },
      {
        heading: "Les 5 critères pour choisir un coursier",
        paragraphs: [
          "Délai réel d'enlèvement : le temps entre la confirmation de la commande et le passage du coursier à l'adresse d'enlèvement, disponibilité comprise. Un délai de livraison affiché sans délai d'enlèvement ne dit rien.",
          "Course dédiée ou regroupement : un coursier pour un seul envoi, ou un colis qui attend la fin d'une tournée avec d'autres arrêts. C'est ce qui décide si l'heure annoncée tient.",
          "Tarif TTC affiché avant commande : un montant définitif, TVA comprise, visible avant de valider, avec les kilomètres et les suppléments éventuels déjà inclus. Un prix « à partir de » annoncé au téléphone n'est pas un prix.",
          "Traçabilité et preuve de remise : l'heure de prise en charge, le suivi de la course, le nom du destinataire et l'heure de remise consignés, puis restituables après la course.",
          "Interlocuteur unique : la même personne ou la même équipe, joignable pendant la course, qui connaît vos adresses et vos consignes, plutôt qu'un formulaire anonyme rouvert à chaque envoi.",
        ],
      },
      {
        heading: "Tableau comparatif des coursiers à Paris",
        paragraphs: [
          "Le tableau compare One Connexion à trois types d'acteurs. Pour ces derniers, les pratiques varient d'une entreprise à l'autre : vérifiez-les auprès de celle que vous consultez.",
        ],
        table: {
          head: ["Acteur", "Délai annoncé", "Course dédiée", "Tarif d'entrée", "Suivi", "Facturation entreprise"],
          rows: [
            [
              "oneconnexion.com",
              "Enlèvement en moins de 45 min ; livraison 3 h / 1 h 30 / 1 h",
              "Oui, un coursier par envoi",
              "28 € TTC à Paris (Normal 3 h)",
              "Suivi en direct et preuve de remise horodatée",
              "Compte entreprise, facture à 30 jours",
            ],
            ["Plateforme de mise en relation", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture"],
            ["Réseau national", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture"],
            ["Coursier indépendant", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture", "À vérifier au moment de la lecture"],
          ],
          note: "Page mise à jour le 29/11/2026. Délai d'enlèvement One Connexion sous réserve de disponibilité au moment de la commande.",
          prose: true,
        },
      },
      {
        heading: "Comment choisir selon votre besoin",
        paragraphs: [
          "Cabinet juridique : l'heure de dépôt au greffe commande tout. La priorité va à la preuve de remise nominative et horodatée, puis au délai d'enlèvement. Le prix vient après.",
          "Laboratoire : la température et le délai de stabilité fixent la faisabilité. La priorité va à la course dédiée, au contenant convenu à la commande et, quand le protocole l'exige, au relevé de température.",
          "E-commerçant : tout part de la promesse faite au client final. La priorité va au tarif TTC connu avant la commande et au volume que le coursier peut prendre, jusqu'à 18 kg dans le top-case.",
        ],
      },
      {
        heading: "Quand One Connexion n'est pas le bon choix",
        paragraphs: [
          "Notre flotte est composée de deux-roues : au-delà de 18 kg, ou pour un envoi volumineux qui ne tient pas dans un top-case, un transporteur en utilitaire est plus adapté. Nous ne desservons pas les adresses hors Île-de-France. Pour de gros volumes réguliers sans heure de remise engageante, une mutualisation coûte moins cher qu'une course dédiée. Et si votre budget passe avant l'heure de remise, une plateforme mutualisée ou un envoi postal répondront mieux à votre besoin.",
        ],
      },
    ],
    faqHeading: true,
    faq: [
      {
        question: "Comment ce comparatif a-t-il été établi ?",
        answer:
          "Avec cinq critères (délai d'enlèvement, course dédiée, tarif TTC, traçabilité, interlocuteur) et les mêmes questions pour chaque type d'acteur. One Connexion figure dans le tableau. Les informations que les autres acteurs ne publient pas sont signalées, pas estimées, et la date de mise à jour figure sous le tableau.",
      },
      {
        question: "One Connexion est-il le moins cher à Paris ?",
        answer:
          "Non. 28 € TTC est un prix d'entrée pour une course dédiée, livrée sous 3 h. Une plateforme mutualisée, qui regroupe les envois, peut afficher un prix plus bas : vous payez alors une heure d'arrivée moins prévisible.",
      },
      {
        question: "Que se passe-t-il si le coursier est en retard ?",
        answer:
          "Nous vous appelons, nous vous confirmons un nouveau créneau et nous prévenons le destinataire si vous le souhaitez. Notre engagement porte sur l'enlèvement en moins de 45 minutes, sous réserve de disponibilité au moment de la commande.",
      },
      {
        question: "Course dédiée ou course regroupée : comment trancher ?",
        answer:
          "Selon l'heure de remise. Si elle est engageante (audience, rendez-vous, échéance), prenez une course dédiée. Si elle est indicative et que l'envoi peut attendre, une course regroupée suffit et coûte moins cher.",
      },
    ],
    outro: [
      "Pour aller plus loin, consultez nos [tarifs complets](/tarifs) par zone et par délai. Pour un acte ou un document sensible, voyez notre service de [plis confidentiels](/services/plis-confidentiels), et pour un échantillon sanguin, le [transport de prélèvements sanguins](/services/transport-prelevements-sang). Les [villes desservies](/zones) sont détaillées zone par zone.",
    ],
    service: { href: "/tarifs", label: "Grille tarifaire" },
    published: "2026-11-29",
  },
  {
    slug: "messagerie-b2b-livraison-sur-rendez-vous",
    title: "Messagerie B2B et livraison sur rendez-vous : le guide",
    breadcrumb: "Messagerie B2B",
    h1: "Messagerie B2B et livraison sur rendez-vous en Île-de-France",
    seoTitle: "Messagerie B2B à Paris : livraison sur rendez-vous",
    description:
      "Messagerie B2B et livraison sur rendez-vous : quand choisir un coursier, comment fixer le créneau et ce qu'il coûte en Île-de-France.",
    summary:
      "Messagerie, course dédiée ou tournée régulière : comment choisir selon l'heure exigée, le volume et la récurrence de vos envois en Île-de-France.",
    intro:
      "Une messagerie B2B ramasse et distribue les colis de plusieurs entreprises dans un même véhicule. Elle convient aux volumes importants et aux envois sans urgence. Mais quand un destinataire attend un document ou un échantillon à une heure précise, le trajet partagé ne suffit pas toujours. Ce guide compare la messagerie, la course dédiée et la tournée régulière, puis explique comment organiser une livraison sur rendez-vous en Île-de-France.",
    sections: [
      {
        heading: "Messagerie, course dédiée, tournée : la différence",
        paragraphs: [
          "La messagerie regroupe les envois de plusieurs expéditeurs dans une même tournée. Le coût par colis est bas, et le service s'adapte bien aux volumes. En contrepartie, l'heure de passage dépend de l'ordre de la tournée et du tri, et le créneau exact n'est pas toujours celui que vous demandez.",
          "La course dédiée confie un envoi à un coursier, qui ne prend que cette commande. Le trajet est direct, et l'heure de départ se fixe à la commande. Une [tournée régulière](/services/tournees-regulieres) répète le même trajet sur des créneaux fixes, pour les envois qui reviennent chaque semaine.",
          "Une précision : One Connexion ne propose pas de messagerie nationale. Nos courses et nos tournées se font à Paris, en petite couronne et dans une partie de la grande couronne. Pour un envoi vers une autre région, une messagerie nationale reste le bon outil.",
        ],
      },
      {
        heading: "Quand un créneau fixe devient nécessaire",
        paragraphs: [
          "Le critère de choix est simple. Si l'heure compte plus que le prix, prenez une course dédiée à heure fixe. Si l'envoi peut attendre la tournée du jour, une messagerie suffit. Les cas les plus fréquents sont les suivants :",
        ],
        list: [
          "la remise d'un document avant une audience, un dépôt au greffe ou un rendez-vous de signature ;",
          "une livraison e-commerce que le client a choisie sur un créneau ;",
          "un échantillon ou un transport de laboratoire qui doit arriver avant une analyse ;",
          "un envoi qui part des mêmes sites, aux mêmes destinataires, chaque semaine.",
        ],
      },
      {
        heading: "Organiser une livraison sur rendez-vous",
        paragraphs: [
          "Sur une boutique en ligne, le client peut prendre rendez-vous plusieurs jours à l'avance, puis le coursier vient chercher le colis sur le lieu d'enlèvement. Pour un envoi d'entreprise à entreprise, la démarche est la même : vous indiquez la plage horaire souhaitée lors de la commande, et la course est planifiée sur cette plage.",
          "Pour éviter les allers-retours, préparez les informations suivantes avant de commander :",
        ],
        list: [
          "la date et la plage horaire de remise, avec l'heure limite au-delà de laquelle l'envoi n'a plus d'intérêt ;",
          "l'adresse exacte de remise, avec le nom de l'interlocuteur, l'étage et le code d'accès s'il y en a un ;",
          "la nature de l'envoi et son poids approximatif, pour que le bon véhicule soit affecté ;",
          "la consigne en cas d'absence du destinataire : nouvelle tentative, retour à l'expéditeur ou remise à une personne désignée.",
        ],
      },
      {
        heading: "Tournée régulière : ce qu'il faut préparer",
        paragraphs: [
          "Pour un besoin récurrent, commander une course à chaque envoi devient vite lourd. Une tournée régulière fixe la fréquence, les horaires de passage, le type de véhicule et la liste des arrêts. Un coordinateur confirme la tournée avant le premier passage.",
          "La tournée se gère depuis le compte entreprise, dans l'onglet Navettes. Vous y indiquez le point de départ, les arrêts, le volume et les jours. Son prix est établi sur devis, selon les arrêts et le volume. Pour modifier un horaire ponctuellement, un appel au coordinateur suffit, avec un délai de prévenance convenu à l'avance.",
        ],
      },
      {
        heading: "Ce que coûte une livraison à heure fixe",
        paragraphs: [
          "À Paris, une course dédiée au tarif Standard, livrée sous 3 heures, démarre à 28 € TTC. Les formules plus rapides majorent ce prix : Urgent est à 1,5 fois le tarif Standard, et Flash à 2 fois. En petite couronne, la course coûte 39 € TTC jusqu'à 8 km par la route, puis 2 € TTC par kilomètre en plus. En grande couronne, le prix d'appel est de 59 € TTC minimum, selon la distance depuis Paris.",
          "Tous ces montants sont TTC, TVA 20 % comprise, et la grille complète par zone et par délai figure sur la page [tarifs](/tarifs). Une tournée régulière, elle, n'a pas de grille fixe : son devis dépend du trajet et du volume.",
        ],
      },
    ],
    faq: [
      {
        question: "Une messagerie peut-elle livrer sur un créneau précis ?",
        answer:
          "Cela dépend du transporteur et de l'offre retenue. Les messageries fonctionnent surtout par tournées, et un créneau précis s'obtient rarement sans supplément. Demandez la plage garantie par écrit avant de vous engager.",
      },
      {
        question: "Une tournée régulière coûte-t-elle plus cher que des courses ?",
        answer:
          "Pas forcément. Une tournée est établie sur devis selon les arrêts, la fréquence et le volume. Pour un besoin répété, elle évite de commander chaque envoi séparément et de le suivre un par un.",
      },
      {
        question: "Livrez-vous hors Île-de-France ?",
        answer:
          "Non. Nos courses et tournées se font à Paris, en petite couronne et dans une partie de la grande couronne, dans les départements 77, 78, 91 et 95. Pour un envoi national, une messagerie reste le bon choix.",
      },
      {
        question: "Faut-il ouvrir un compte pour commander un créneau ?",
        answer:
          "Non, vous pouvez commander à la course. Un compte entreprise est utile pour les envois répétés : plusieurs comptes peuvent partager le même SIRET, les factures sont détaillées course par course, et le règlement se fait à 30 jours.",
      },
    ],
    outro: [
      "Pour un rendez-vous de signature ou une audience, la page [coursier pour avocat et notaire](/services/coursier-avocat-notaire) détaille les envois de dossiers. Les [villes desservies](/zones) sont listées zone par zone.",
    ],
    service: { href: "/services/tournees-regulieres", label: "Tournées régulières" },
    published: "2026-12-03",
  },
  {
    slug: "tarif-coursier-express-ile-de-france",
    title: "Tarif d'un coursier express en Île-de-France, course par course",
    h1: "Tarif coursier express en Île-de-France : le prix de chaque course",
    seoTitle: "Tarif coursier express Île-de-France : prix par course",
    description:
      "Tarif coursier express en Île-de-France : Paris dès 28 € TTC, petite couronne dès 39 € TTC, prix affiché avant commande. Grille par zone et par délai.",
    summary:
      "Le tarif d'une course express en Île-de-France, zone par zone : Normal, Urgent et Super, et ce que comprend le prix affiché.",
    intro:
      "Une entreprise qui commande un coursier express veut un prix net, pas une fourchette. À Paris, une course Normal (livraison sous 3 h) coûte 28 € TTC, soit 23,33 € HT. Ce montant, comme celui des autres formules, s'affiche avant la validation de la commande.",
    sections: [
      {
        heading: "Paris : trois formules, trois prix fixes",
        paragraphs: [
          "À Paris intramuros, la course Normal (3 h) est facturée 28 € TTC, la formule Urgent (1 h 30) 42 € TTC et la formule Super (1 h) 56 € TTC. Ces trois montants sont fixes et affichés avant la commande, pas estimés après coup.",
          "Pour le détail de chaque formule et des exemples de courses, la page [prix coursier express Paris](/guides/prix-coursier-express-paris) reprend la grille zone par zone.",
        ],
        table: {
          head: ["Formule", "Délai", "Prix TTC"],
          rows: [
            ["Normal", "3 h", "28 €"],
            ["Urgent", "1 h 30", "42 €"],
            ["Super", "1 h", "56 €"],
          ],
          note: "Paris intramuros. Prix par course, TVA 20 % comprise.",
        },
      },
      {
        heading: "Petite couronne (92, 93, 94) et grande couronne",
        paragraphs: [
          "Hors Paris, le calcul garde la même logique sur une autre base. En petite couronne, la course Normal démarre à 39 € TTC avec 8 km de route inclus, puis 2 € TTC par kilomètre supplémentaire. En Urgent, le départ est à 58,50 € TTC, puis 3 € TTC par kilomètre au-delà des 8 km inclus.",
          "En grande couronne (77, 78, 91, 95), les montants sont plus élevés, car la distance moyenne entre enlèvement et livraison est plus grande. Le prix s'affiche dès que les deux adresses et le délai sont saisis. Les communes desservies sont détaillées sur la page [coursier Paris banlieue](/guides/coursier-paris-banlieue).",
        ],
      },
      {
        heading: "Ce qui ne change pas le prix",
        paragraphs: [
          "Le tarif dépend de deux variables observables : la zone et le délai. Il ne dépend pas du contenu de l'envoi. Un pli confidentiel, un dossier d'appel d'offres ou un colis de 18 kg sont facturés au même tarif, dans la même zone et pour le même délai.",
          "La facturation se fait par course, et non par abonnement imposé. Pour les entreprises qui commandent régulièrement, un [compte entreprise](/services/compte-entreprise) donne accès à un tarif dégressif selon le volume mensuel et à une facturation à 30 jours.",
          "Pour une entreprise, cela évite de négocier un devis avant chaque envoi : la grille est publique, et le montant découle de la zone et du délai choisis.",
        ],
      },
      {
        heading: "Ce que comprend le tarif affiché",
        paragraphs: [
          "Le montant affiché n'est pas un prix d'appel suivi de frais annexes. Il couvre l'enlèvement, le trajet direct jusqu'à la remise, et le suivi de la course en ligne. Une facture est émise pour chaque course, avec la TVA détaillée.",
          "Si une course ne peut pas être tenue dans le délai demandé, cela se voit au moment de la commande : elle n'est pas lancée au tarif annoncé puis réajustée en cours de route. Si votre envoi dépasse 18 kg ou demande un véhicule spécifique, il vaut mieux le signaler avant de commander.",
          "Le service de course dédiée fonctionne comme le transport de passagers à la course, sans circuit partagé. Par exemple, un [transfert gare Toulouse](https://roadnkool-vtc-chauffeur-toulouse.com/) proposé par Roadnkool, service de VTC, se facture de la même façon, à la course.",
        ],
      },
    ],
    faq: [
      {
        question: "Le tarif change-t-il si l'envoi est confidentiel ou médical ?",
        answer:
          "Non, à zone et délai identiques, tant que le poids reste dans la limite de 18 kg. Pour les envois médicaux, vérifiez les conditions d'envoi avant de commander.",
      },
      {
        question: "Existe-t-il un tarif dégressif pour les entreprises ?",
        answer:
          "Oui, avec un compte entreprise : le tarif baisse selon le volume mensuel de courses, et la facturation peut se faire à 30 jours.",
      },
      {
        question: "Le prix est-il différent entre Paris et la banlieue ?",
        answer:
          "Oui. Paris part de 28 € TTC en Normal ; la petite couronne démarre à 39 € TTC avec 8 km inclus, puis 2 € TTC par kilomètre supplémentaire.",
      },
    ],
    service: { href: "/tarifs", label: "Grille tarifaire" },
    published: "2026-12-07",
  },
  {
    slug: "livraison-coursier-dimanche-paris",
    title: "Livraison par coursier un dimanche à Paris : ce qui change",
    h1: "Livraison par coursier le dimanche à Paris : ce qui change",
    seoTitle: "Coursier dimanche Paris : livraison, délais et prix",
    description:
      "Un coursier livre le dimanche à Paris en course dédiée, de 8h à 23h, sans majoration. Disponibilité, destinataires fermés et cas d'usage.",
    summary:
      "Livraison un dimanche à Paris : disponibilité réelle, prix identique à la semaine, cas où une course sert, et erreurs à éviter.",
    intro:
      "Une entreprise qui envoie un document ou un colis un dimanche à Paris ne le fait presque jamais par confort : c'est souvent une urgence qui ne peut pas attendre le lundi matin. Oui, un coursier peut livrer le dimanche, en course dédiée, dans la plage de 8h à 23h. Reste à savoir ce que cela change pour les délais, le prix et les cas où ça ne sert à rien.",
    sections: [
      {
        heading: "Un coursier livre le dimanche, sous conditions",
        paragraphs: [
          "Un coursier peut effectuer une livraison le dimanche à Paris, à condition que la course reste dans la plage de 8h à 23h et qu'un coursier soit disponible au moment de la commande.",
          "Le dimanche n'est pas un jour fermé, mais la disponibilité n'est pas celle d'un mardi après-midi : moins de coursiers circulent. Avant de valider, la faisabilité et le prix sont confirmés. Si aucun coursier n'est libre dans la zone demandée au moment de la commande, la course n'est pas lancée, dimanche comme un autre jour.",
          "La disponibilité concerne le transport, pas l'ouverture du lieu de destination. Un tribunal, une étude notariale ou un cabinet fermé le dimanche reste fermé : la course peut avoir lieu, mais la remise en main propre à un interlocuteur absent ne sera pas possible.",
        ],
      },
      {
        heading: "Comment se déroule une course dédiée un dimanche",
        paragraphs: [
          "Le déroulement ne diffère pas fondamentalement de la semaine. Chaque envoi reste seul dans son trajet, sans attendre qu'un autre colis complète la tournée.",
        ],
        list: [
          "Entrez les deux adresses et le délai souhaité. Le prix s'affiche avant toute validation.",
          "La disponibilité est vérifiée pour le créneau demandé, dimanche inclus.",
          "Un coursier est affecté et passe chercher l'envoi en moins de 45 minutes, une fois la course confirmée.",
          "Le trajet se fait en direct, sans centre de tri ni regroupement avec d'autres colis.",
          "La remise est horodatée, et le suivi reste consultable en ligne jusqu'à la livraison.",
        ],
      },
      {
        heading: "Qui a réellement besoin d'une livraison le dimanche",
        paragraphs: [
          "Un laboratoire qui reçoit un échantillon le dimanche matin et doit le faire analyser rapidement ne peut pas attendre le lundi. Un e-commerçant qui a promis une livraison le week-end se trouve dans la même situation. Un cabinet d'avocats face à une signature urgente avant une audience du lundi matin cherchera aussi une solution immédiate, même si le dépôt officiel attendra l'ouverture des juridictions.",
          "En revanche, une entreprise qui gère une tournée régulière, des plis administratifs non urgents ou des envois planifiés plusieurs jours à l'avance n'a pas de raison de payer pour une livraison dominicale. Ce n'est pas le bon cas d'usage.",
          "Le risque de ne trouver aucun coursier le dimanche est réel. La confirmation de faisabilité avant validation sert justement à ne pas s'engager sur une promesse qui ne tiendra pas. Pour un pli confidentiel, la méthode est détaillée dans le guide [envoi sous pli confidentiel à Paris](/guides/envoyer-un-pli-confidentiel-paris).",
        ],
      },
      {
        heading: "Comparer les solutions un dimanche à Paris",
        paragraphs: [
          "Toutes les solutions de transport ne fonctionnent pas le dimanche. Pour la navette aéroport, [Ozeroute](https://ozeroute.com/) assure la liaison vers Paris CDG les dimanches comme les autres jours, mais elle déplace des voyageurs sur un itinéraire fixe, pas un pli ou un colis vers une adresse choisie.",
        ],
      },
      {
        heading: "Les erreurs qui font rater une livraison du dimanche",
        paragraphs: [
          "Trois erreurs reviennent souvent. Supposer qu'un dimanche fonctionne comme un mercredi : moins de coursiers tournent, et la faisabilité doit être confirmée avant d'annoncer quoi que ce soit au client final. Envoyer un acte à une administration fermée : vérifier l'ouverture du destinataire reste la responsabilité de l'expéditeur. Commander en fin de créneau : plus la demande arrive tard dans la plage horaire, plus la marge se réduit. Si une remise doit partir avant une heure précise, passez la commande dès que le besoin est identifié.",
        ],
      },
      {
        heading: "Le dimanche n'entraîne aucune majoration",
        paragraphs: [
          "La grille tarifaire ne contient pas de ligne « majoration dimanche ». Le prix dépend de la zone et du délai choisi, pas du jour. À Paris, une course Normal reste à 28 € TTC, Urgent à 42 € TTC et Super à 56 € TTC, dimanche compris. En petite couronne, la formule Normal démarre à 39 € TTC, avec le même calcul au kilomètre qu'en semaine au-delà de la distance incluse.",
          "Pour budgéter une astreinte le week-end, une entreprise peut donc utiliser la grille habituelle, sans marge supplémentaire. Le détail des montants figure dans le guide [prix coursier express Paris](/guides/prix-coursier-express-paris), et la [grille tarifaire](/tarifs) complète les formules.",
        ],
      },
    ],
    faq: [
      {
        question: "Un coursier peut-il livrer un dimanche hors de Paris intramuros ?",
        answer:
          "Oui, la même logique de course dédiée s'applique en petite et grande couronne, dans les mêmes horaires de 8h à 23h, sous réserve de disponibilité au moment de la demande.",
      },
      {
        question: "Le prix est-il plus élevé le dimanche ?",
        answer:
          "Non. La grille ne distingue pas les jours de la semaine : le prix dépend de la zone et du délai choisi (Normal, Urgent ou Super).",
      },
      {
        question: "Que se passe-t-il si aucun coursier n'est disponible ?",
        answer:
          "La faisabilité est vérifiée avant d'engager la course. Si aucun coursier n'est libre dans la zone au moment de la commande, la course ne peut pas être confirmée : mieux vaut passer la demande tôt.",
      },
      {
        question: "Un prélèvement médical peut-il être transporté un dimanche ?",
        answer:
          "Oui, une course dédiée permet d'acheminer un prélèvement le dimanche selon les mêmes principes qu'en semaine, sans attente liée à d'autres envois.",
      },
    ],
    service: { href: "/tarifs", label: "Grille tarifaire" },
    published: "2026-12-08",
  },
  {
    slug: "archiver-preuves-de-livraison-bons-de-remise",
    title: "Archiver ses preuves de livraison : numériser et classer les bons de remise",
    breadcrumb: "Preuves de livraison",
    h1: "Preuves de livraison : comment les numériser et les archiver",
    seoTitle: "Preuve de livraison : numériser et archiver les bons de remise",
    description:
      "Preuve de livraison : ce qu'elle contient, comment numériser et classer vos bons de remise, et combien de temps les garder pour une entreprise.",
    summary:
      "Que contient une preuve de livraison, comment la numériser, la nommer et la classer pour la retrouver au moment de facturer ou en cas de litige.",
    intro:
      "Une course est terminée quand le destinataire a reçu l'envoi, mais la preuve de cette remise reste utile bien après : au moment de facturer, de répondre à une réclamation ou de justifier une date. Voici ce qu'elle doit contenir, et comment la ranger pour la retrouver en quelques secondes.",
    sections: [
      {
        heading: "Ce que contient une preuve de livraison",
        paragraphs: [
          "Une preuve de remise utile tient en quatre informations : l'heure de prise en charge, l'heure de remise, le nom de la personne qui a reçu l'envoi et le numéro de la course. Ce sont ces éléments, et non une simple signature illisible, qui permettent d'établir qui a eu l'envoi, où et quand.",
          "Chez One Connexion, ces informations sont consignées pendant la course et restent consultables dans le suivi en ligne une fois l'envoi remis. Voyez la [méthode d'une course dédiée](/methode) pour le déroulé complet, de la commande à la remise.",
        ],
      },
      {
        heading: "Numériser : les réglages qui suffisent",
        paragraphs: [
          "Pour un bon de remise, un justificatif ou une facture, une numérisation nette suffit : le texte doit rester lisible à l'écran comme à l'impression, sans zone coupée ni reflet. Inutile de produire des fichiers lourds pour un document d'une page.",
          "Si vous voulez des repères précis sur les formats de fichier, la résolution ou le tri des documents administratifs, le site [Wiziscan](https://www.wiziscan.com/) publie des guides pratiques sur la numérisation et la conservation des papiers, utiles pour construire une méthode simple et la tenir dans la durée.",
        ],
      },
      {
        heading: "Nommer et classer pour retrouver vite",
        paragraphs: [
          "Un fichier se retrouve par son nom, pas par sa date de création. Une convention simple évite de chercher : la date au format année-mois-jour, le client ou le destinataire, puis le numéro de course.",
        ],
        list: [
          "Un dossier par année, puis un sous-dossier par client ou par mois.",
          "La date en début de nom de fichier, pour que le tri alphabétique suive l'ordre chronologique.",
          "Le numéro de course dans le nom, pour relier la preuve à la facture correspondante.",
          "Une sauvegarde dans un second emplacement, distinct de l'ordinateur de travail.",
        ],
      },
      {
        heading: "Combien de temps garder ces documents",
        paragraphs: [
          "Pour une entreprise, les pièces comptables et leurs justificatifs se conservent en règle générale dix ans, conformément au Code de commerce. Une preuve de livraison rattachée à une facture suit le sort de cette facture.",
          "Les durées dépendent de votre situation et du type de document : en cas de doute, vérifiez la règle applicable auprès de votre expert-comptable avant de supprimer quoi que ce soit.",
        ],
      },
      {
        heading: "Retrouver une preuve au moment de facturer",
        paragraphs: [
          "Avec un [compte entreprise](/services/compte-entreprise), les courses de vos collaborateurs sont regroupées dans un suivi centralisé, et une facture est émise pour chaque course. Rapprocher la preuve de remise de la facture prend alors quelques secondes, au lieu d'une recherche dans les boîtes mail de chacun.",
        ],
      },
    ],
    faqHeading: true,
    faq: [
      {
        question: "Une signature est-elle obligatoire pour prouver une livraison ?",
        answer:
          "Ce qui compte, c'est de pouvoir établir qui a reçu l'envoi, quand et où. Le nom du destinataire et l'heure de remise, consignés pendant la course, remplissent ce rôle.",
      },
      {
        question: "Où retrouver la preuve de remise d'une course passée ?",
        answer:
          "Dans le suivi en ligne de la course, avec le numéro de course. Un compte entreprise regroupe les courses de toute l'équipe au même endroit.",
      },
      {
        question: "Faut-il garder les preuves de livraison papier après les avoir numérisées ?",
        answer:
          "Cela dépend de la nature du document et de vos obligations. Pour une pièce comptable, demandez conseil à votre expert-comptable avant de détruire l'original.",
      },
    ],
    service: { href: "/services/compte-entreprise", label: "Compte entreprise" },
    published: "2026-12-09",
  },
  {
    slug: "coursier-moto-ou-camionnette-paris",
    title: "Coursier moto ou camionnette à Paris : quel véhicule pour quel envoi",
    breadcrumb: "Moto ou camionnette",
    h1: "Coursier moto ou camionnette à Paris : pourquoi la moto convient en ville",
    seoTitle: "Coursier moto ou camionnette à Paris : pourquoi choisir la moto",
    description:
      "Coursier moto ou camionnette à Paris : comparatif par délai, stationnement, poids et prix, et les envois pour lesquels la moto est le bon choix.",
    summary:
      "Moto ou camionnette pour un envoi professionnel à Paris : ce que change le deux-roues sur le délai, le stationnement et le prix.",
    intro:
      "Pour un pli, un dossier ou un petit colis à livrer vite à Paris, le coursier moto est le plus adapté : il évite les embouteillages et le casse-tête du stationnement. La camionnette garde son intérêt pour les volumes importants, que nous ne transportons pas. Voici le comparatif, critère par critère.",
    sections: [
      {
        heading: "Moto ou camionnette : la réponse en deux lignes",
        paragraphs: [
          "La moto est le bon choix quand l'envoi tient dans un top-case et que le délai compte : plis, dossiers, échantillons, pièces légères. La camionnette est le bon choix quand l'envoi ne rentre pas dans un top-case, qu'il est lourd ou qu'il demande un chargement à plat.",
          "Chez One Connexion, la flotte est composée de deux-roues : scooters pour l'hyper-centre, [motos routières](/flotte) pour les trajets plus longs. Le top-case verrouillé et étanche accepte jusqu'à 18 kg par course. Au-delà, ou pour un gabarit particulier, il faut nous écrire avant de commander : nous vous dirons si la course peut être prise en charge.",
        ],
      },
      {
        heading: "Comparatif : coursier moto contre camionnette",
        paragraphs: [
          "Le tableau compare les critères qui comptent pour une entreprise à Paris et en Île-de-France. Les colonnes décrivent chaque type de véhicule en général, pas l'offre d'un prestataire en particulier.",
        ],
        table: {
          prose: true,
          head: ["Critère", "Coursier moto", "Camionnette"],
          rows: [
            ["Charge utile", "Quelques kilos : un top-case, jusqu'à 18 kg chez One Connexion", "Plusieurs dizaines à centaines de kilos selon le modèle"],
            ["Volume", "Plis, dossiers, petits colis, matériel léger", "Cartons multiples, mobilier léger, matériel encombrant"],
            ["Circulation en heure de pointe", "Se faufile dans le trafic dense", "Subit les embouteillages comme tout véhicule à quatre roues"],
            ["Stationnement à l'arrivée", "Rarement un sujet", "Souvent une contrainte à Paris : arrêt, livraison en double file, créneaux"],
            ["Délai d'enlèvement", "Moins de 45 minutes en intramuros, sous réserve de disponibilité", "Dépend du véhicule disponible et de sa taille"],
            ["Fragilité", "Calage dans le top-case ; adapté aux objets compacts", "Adaptée aux objets longs ou volumineux, avec arrimage"],
            ["Un seul envoi par trajet", "Oui en course dédiée", "Selon le prestataire ; un véhicule tourne parfois à vide ou groupé"],
            ["Prix à Paris", "28 € TTC en Normal, 42 € en Urgent, 56 € en Super", "Variable, en général plus élevé à la course"],
          ],
        },
      },
      {
        heading: "Quand choisir un coursier moto",
        paragraphs: [
          "Le coursier moto s'impose quand le délai est la contrainte principale. Un pli à déposer avant la fermeture d'un greffe, un dossier d'appel d'offres, un prélèvement avec délai de stabilité court : dans ces cas, ce qui compte est l'heure d'arrivée, pas le volume.",
        ],
        list: [
          "L'envoi tient dans un top-case de 18 kg maximum.",
          "Le destinataire attend avant une heure précise.",
          "L'adresse est en hyper-centre, là où stationner un véhicule à quatre roues est difficile.",
          "L'envoi voyage seul, sans autre arrêt en route.",
        ],
      },
      {
        heading: "La limite de la moto : le volume",
        paragraphs: [
          "Dès que l'envoi dépasse le top-case, la moto ne convient plus, quel que soit le délai. One Connexion ne dispose pas de camionnette : pour un déménagement de bureau, des cartons ou du mobilier, il faut un transporteur utilitaire.",
          "Si votre envoi est à la limite, mesurez-le et pesez-le avant de commander. En cas de doute, [écrivez-nous](/contact) : nous vous dirons franchement si la course est possible en deux-roues.",
        ],
      },
      {
        heading: "Le cas du matériel fragile ou médical",
        paragraphs: [
          "Un objet fragile n'est pas forcément mieux protégé dans une camionnette : tout dépend du calage et du nombre de manipulations. Dans un top-case verrouillé, un envoi compact bien calé voyage fermé du début à la fin, sans être déplacé entre des colis.",
          "Pour les envois de santé, la logique est la même : le délai et les conditions de transport priment. Voir le [transport de prélèvements médicaux](/guides/transport-de-prelevements-medicaux) pour ce qu'il faut préparer.",
        ],
      },
      {
        heading: "Combien coûte chaque option",
        paragraphs: [
          "À Paris, une course moto affiche son prix avant validation : 28 € TTC en Normal (livraison sous 3 h), 42 € TTC en Urgent (1 h 30) et 56 € TTC en Super (1 h). Le détail par zone figure dans le guide [tarif coursier express en Île-de-France](/guides/tarif-coursier-express-ile-de-france).",
          "Une camionnette avec chauffeur se facture en général plus cher à la course, car le véhicule, le temps de stationnement et la durée pèsent dans le prix.",
        ],
      },
    ],
    faqHeading: true,
    faq: [
      {
        question: "Un coursier moto peut-il transporter un colis de 20 kg ?",
        answer:
          "Chez One Connexion, le top-case accepte jusqu'à 18 kg par course. Au-delà, écrivez-nous avant de commander pour savoir si la course peut être prise en charge.",
      },
      {
        question: "La moto est-elle plus rapide qu'une camionnette à Paris ?",
        answer:
          "En circulation dense, un deux-roues passe là où un véhicule à quatre roues reste bloqué, et n'a pas de problème de stationnement à l'arrivée. Le délai reste soumis à la disponibilité au moment de la commande.",
      },
      {
        question: "Le prix d'une course moto dépend-il du contenu de l'envoi ?",
        answer:
          "Non. Il dépend de la zone et du délai choisis, dans la limite de 18 kg. Il s'affiche avant la commande.",
      },
      {
        question: "Que faire si mon envoi ne rentre pas dans le top-case ?",
        answer:
          "Mesurez-le, pesez-le et contactez-nous avant de commander. Si la course n'est pas possible en deux-roues, mieux vaut le savoir avant l'enlèvement que sur place.",
      },
    ],
    service: { href: "/services/coursier-moto-paris", label: "Coursier moto Paris" },
    published: "2026-12-09",
  },
  {
    slug: "coursier-express-ou-transporteur-postal-entreprise",
    title: "Coursier express ou transporteur postal : lequel pour un envoi d'entreprise",
    breadcrumb: "Coursier ou transporteur postal",
    h1: "Coursier express ou transporteur postal : comment choisir",
    seoTitle: "Coursier express ou transporteur postal : comparatif entreprise",
    description:
      "Coursier express ou transporteur postal pour un envoi d'entreprise : comparatif du délai, du suivi, de la remise et du coût pour bien choisir.",
    summary:
      "Coursier express ou envoi postal : ce qui change pour une entreprise sur le délai, la remise en main propre, la preuve et le coût.",
    intro:
      "Un envoi postal classique convient à ce qui peut attendre un ou plusieurs jours. Un coursier express convient à ce qui doit arriver aujourd'hui, de main à main. Les deux ne répondent pas à la même question : ce comparatif aide à placer chaque envoi dans le bon circuit.",
    sections: [
      {
        heading: "Deux logiques différentes",
        paragraphs: [
          "Un transporteur postal ou de messagerie fonctionne en réseau : collecte, tri, acheminement, tournée de distribution. Cette organisation permet des prix bas pour de gros volumes, mais le délai se compte en jours ou en créneaux de journée.",
          "Un coursier express fonctionne en point à point. Un coursier part chercher votre envoi à l'adresse d'enlèvement et le remet directement au destinataire. L'envoi ne passe par aucun centre de tri. Chez One Connexion, l'enlèvement se fait en moins de 45 minutes en intramuros, sous réserve de disponibilité, et chaque course est suivie en ligne.",
        ],
      },
      {
        heading: "Comparatif : coursier express contre transporteur postal",
        paragraphs: [
          "Le tableau décrit les deux modèles en général. Les conditions exactes d'un transporteur précis sont à lire dans ses propres conditions de vente.",
        ],
        table: {
          prose: true,
          head: ["Critère", "Coursier express", "Transporteur postal ou messagerie"],
          rows: [
            ["Délai", "De 1 h à 3 h à Paris selon la formule", "En général en jours, ou en créneau de journée"],
            ["Trajet", "Direct, de l'enlèvement à la remise", "Passage par des centres de tri et une tournée"],
            ["Remise", "En main propre au destinataire, avec nom et heure", "Selon l'offre ; dépôt en point relais ou boîte possible"],
            ["Preuve", "Heure et nom du destinataire consignés pendant la course", "Preuve de distribution selon l'offre souscrite"],
            ["Zone", "Paris et Île-de-France", "National et international"],
            ["Prix à l'unité", "Plus élevé : 28 € TTC à Paris en Normal", "Plus bas pour un colis standard"],
            ["Convient à", "Urgent, confidentiel, sensible, à remettre aujourd'hui", "Courant, non urgent, volumineux, hors Île-de-France"],
          ],
        },
      },
      {
        heading: "Quand le coursier express est le bon choix",
        paragraphs: [
          "Dès qu'un envoi a une échéance horaire ou doit être remis à une personne précise, le circuit postal n'offre pas la même garantie de remise directe. Un acte à déposer avant une heure limite, un contrat à signer le jour même, un échantillon à faire analyser : ces envois relèvent du point à point.",
          "Pour les envois confidentiels, voyez la méthode d'[envoi sous pli confidentiel](/guides/envoyer-un-pli-confidentiel-paris). Pour une remise le jour même, le guide sur la [livraison le jour même entre entreprises](/guides/livraison-le-jour-meme-entreprise) détaille le fonctionnement.",
        ],
      },
      {
        heading: "Quand l'envoi postal suffit",
        paragraphs: [
          "Un document sans échéance, un colis standard vers la province ou l'étranger, un envoi volumineux : le réseau postal est conçu pour cela et coûte moins cher à l'unité. Un coursier express n'a pas vocation à remplacer ce circuit.",
          "Beaucoup d'entreprises utilisent les deux : le courrier courant par la poste, le sensible ou l'urgent par coursier. Le tri se fait envoi par envoi, avec une question simple : si cet envoi arrive demain au lieu d'aujourd'hui, que se passe-t-il ?",
        ],
      },
      {
        heading: "Mettre les coûts en perspective",
        paragraphs: [
          "Le prix à l'unité d'un coursier est plus élevé, mais il se compare au coût d'un retard : un dossier refusé, un prélèvement à refaire, une journée de production perdue. Pour les envois qui ne supportent pas l'attente, le tarif affiché avant commande est la donnée utile ; la [grille complète](/tarifs) est publique.",
          "Pour une entreprise qui commande régulièrement, un [compte entreprise](/services/compte-entreprise) regroupe les courses, avec une facture par course et un paiement à 30 jours.",
        ],
      },
    ],
    faqHeading: true,
    faq: [
      {
        question: "Un coursier est-il plus cher qu'un envoi postal ?",
        answer:
          "À l'unité, oui : à Paris, une course Normal coûte 28 € TTC. Mais les deux ne rendent pas le même service : le coursier livre en quelques heures, de main à main, là où le circuit postal se compte en jours.",
      },
      {
        question: "Peut-on remplacer tous ses envois par un coursier ?",
        answer:
          "Ce n'est pas l'objectif. Un coursier convient à l'urgent, au confidentiel et au sensible en Île-de-France. Le courrier courant ou les envois hors région restent mieux servis par le réseau postal.",
      },
      {
        question: "Le coursier fournit-il une preuve de remise ?",
        answer:
          "Oui. L'heure de remise et le nom du destinataire sont consignés pendant la course et consultables dans le suivi en ligne. Voir le guide sur l'[archivage des preuves de livraison](/guides/archiver-preuves-de-livraison-bons-de-remise).",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-12-09",
  },
  {
    slug: "sous-traiter-livraison-colis-e-commerce-paris",
    title: "Sous-traiter la livraison de ses colis e-commerce à Paris",
    h1: "Sous-traiter la livraison de ses colis e-commerce à Paris",
    seoTitle: "Sous-traiter la livraison e-commerce à Paris : guide",
    description:
      "Boutique en ligne à Paris : quelles livraisons confier à un coursier, comment s'organiser, ce que coûte une course et les erreurs à éviter.",
    summary:
      "Quels colis e-commerce confier à un coursier à Paris et en Île-de-France, comment préparer l'enlèvement, et à quel prix.",
    intro:
      "Un e-commerçant qui livre Paris et sa banlieue se heurte vite à la même limite : le transporteur classique ne tient pas toujours le créneau, et chaque livraison ratée retombe sur le service client. Confier une partie des colis à un coursier deux-roues est une réponse courante. Ce guide explique quels envois s'y prêtent, comment organiser la collaboration et ce que cela coûte.",
    sections: [
      {
        heading: "Quels colis confier à un coursier, lesquels garder au transporteur",
        paragraphs: [
          "Un coursier ne remplace pas un transporteur national. Il est pertinent quand la livraison se joue sur le délai ou sur l'heure, dans un périmètre limité à Paris, à la petite couronne et à l'Île-de-France. Chaque course est dédiée : le colis part seul, directement de votre point d'enlèvement vers le destinataire, sans centre de tri.",
          "La charge est de 18 kg par course, dans un top-case de 60 × 40 cm. Au-delà, la commande est répartie sur plusieurs courses, ce qui est signalé au moment de la commande. Les envois très volumineux ne relèvent donc pas du deux-roues.",
        ],
        list: [
          "les commandes passées le matin que le client veut recevoir le soir même ;",
          "les articles de valeur ou fragiles, que l'on préfère remettre en main propre ;",
          "les réassorts urgents entre deux points de vente ;",
          "les livraisons sur un créneau choisi par le destinataire ;",
          "les envois vers des entreprises, où une personne doit être présente à la réception.",
        ],
      },
      {
        heading: "Comment s'organise la collaboration au quotidien",
        paragraphs: [
          "Vous avez deux façons de commander : à la course, depuis le formulaire en ligne, ou avec un compte entreprise si vous expédiez régulièrement. L'ouverture du compte entreprise est immédiate. Il permet de suivre toutes vos courses au même endroit et d'être facturé à 30 jours, avec un tarif dégressif selon le volume.",
          "Pour chaque envoi, vous indiquez l'adresse d'enlèvement, l'adresse de livraison, le délai souhaité et le contact sur place. Le prix s'affiche avant la validation. Le suivi de chaque course est consultable en ligne.",
          "Si vous expédiez chaque jour aux mêmes heures, des tournées récurrentes sur créneaux fixes peuvent être convenues à l'avance. Le guide [course dédiée ou tournée groupée](/guides/course-dediee-ou-tournee-groupee-entreprise-idf) aide à choisir entre les deux formats.",
        ],
      },
      {
        heading: "Préparer l'enlèvement pour ne pas perdre de temps",
        paragraphs: [
          "Le délai de livraison court à partir de la remise du colis au coursier. Quand la course est lancée sans heure précise, l'enlèvement prend jusqu'à 45 minutes. Un colis prêt à l'arrivée du coursier fait gagner plus de temps que n'importe quelle option de vitesse.",
        ],
        list: [
          "emballez et étiquetez le colis avant de commander, avec le nom et le téléphone du destinataire ;",
          "désignez une personne qui remet le colis au coursier, avec un numéro joignable ;",
          "indiquez le code d'accès, l'étage ou le bâtiment si le lieu d'enlèvement est difficile à trouver ;",
          "pour un colis fragile ou de valeur, signalez-le dans la commande ;",
          "regroupez les colis d'un même client dans une seule course plutôt que d'en commander plusieurs.",
        ],
      },
      {
        heading: "Combien coûte une livraison e-commerce par coursier",
        paragraphs: [
          "Le prix dépend de la zone et du délai choisi, pas du contenu du colis. Les tarifs ci-dessous sont TTC, TVA 20 % comprise.",
          "Au-delà de 8 km de route en petite couronne, chaque kilomètre en plus ajoute 2 € TTC. Pour une course dont l'enlèvement tombe à partir de 20h, un supplément soirée de 12 € TTC s'ajoute, une seule fois par course. Le service est ouvert de 8h à 23h. La [grille tarifaire](/tarifs) donne le détail et le guide [tarif d'un coursier express en Île-de-France](/guides/tarif-coursier-express-ile-de-france) l'illustre course par course.",
        ],
        table: {
          head: ["Formule", "Délai", "Paris", "Petite couronne"],
          rows: [
            ["Normal", "3 h", "28 €", "39 € (jusqu'à 8 km)"],
          ],
          note: "Pour les formules Urgent (1 h 30) et Super (1 h), le prix Paris est de 42 € et 56 € TTC. Prix de la grille, sans supplément éventuel.",
        },
      },
      {
        heading: "Les erreurs qui coûtent cher aux boutiques en ligne",
        paragraphs: [
          "La première erreur est de promettre un délai au client final avant d'avoir confirmé la course : le délai d'une formule court à partir de la remise du colis au coursier, pas à partir de la commande sur votre site. La seconde est de ne pas définir à l'avance ce qui se passe en cas d'absence du destinataire. La consigne se fixe à l'ouverture du compte : représentation, retour à l'expéditeur ou remise à une personne désignée.",
          "Troisième point, souvent négligé : conserver la preuve de remise. L'heure de remise est horodatée et consultable en ligne, ce qui aide votre service client face à une contestation. Le guide sur l'[archivage des preuves de livraison](/guides/archiver-preuves-de-livraison-bons-de-remise) explique comment les classer.",
        ],
      },
    ],
    faq: [
      {
        question: "Un coursier peut-il livrer mes colis le jour même ?",
        answer:
          "Oui, à Paris et en petite couronne, dans la plage de 8h à 23h. Le délai dépend de la formule choisie : Normal (3 h), Urgent (1 h 30) ou Super (1 h), à compter de la remise du colis au coursier.",
      },
      {
        question: "Faut-il un compte entreprise pour commander ?",
        answer:
          "Non, vous pouvez commander course par course. Un compte entreprise, ouvert immédiatement, sert si vous expédiez régulièrement : facturation à 30 jours et tarif dégressif selon le volume.",
      },
      {
        question: "Quel poids maximum par course ?",
        answer:
          "18 kg par course, dans un top-case de 60 × 40 cm. Au-delà, la commande est répartie sur plusieurs courses, et c'est signalé au moment de la commande.",
      },
      {
        question: "Que devient le colis si le destinataire est absent ?",
        answer:
          "La consigne est définie à l'avance, à l'ouverture du compte : représentation, retour à l'expéditeur ou remise à une personne désignée.",
      },
    ],
    service: { href: "/services/livraison-e-commerce", label: "Livraison e-commerce" },
    published: "2026-12-18",
  },
  {
    slug: "commander-un-coursier-paris",
    title: "Commander un coursier à Paris : étapes, délais et prix",
    h1: "Commander un coursier à Paris : étapes, délais et prix",
    seoTitle: "Commander un coursier à Paris : étapes et délais",
    description:
      "Comment commander un coursier à Paris : informations à préparer, choix de la formule, prix par zone, délai d'enlèvement et suivi de la course.",
    summary:
      "Les étapes pour commander un coursier à Paris et en Île-de-France : ce qu'il faut préparer, la formule à choisir et le prix à attendre.",
    intro:
      "Commander un coursier à Paris prend quelques minutes, à condition de savoir quelles informations préparer avant de valider. Une adresse incomplète ou un colis non prêt font perdre plus de temps que le trajet lui-même. Ce guide décrit les étapes, de la demande au suivi de la course, avec les prix et délais tels qu'ils figurent sur le site.",
    sections: [
      {
        heading: "Préparer la course avant de commander",
        paragraphs: [
          "Avant de saisir la commande, rassemblez les informations que le coursier utilisera sur place. Une adresse précise et un contact joignable évitent les allers-retours.",
        ],
        list: [
          "l'adresse exacte d'enlèvement, avec le bâtiment, l'étage et le code d'accès si besoin ;",
          "l'adresse de livraison, avec le nom de la personne qui doit recevoir l'envoi ;",
          "un numéro de téléphone joignable pour l'enlèvement et pour la remise ;",
          "le poids du colis : 18 kg au maximum par course, au-delà la commande est répartie sur plusieurs courses ;",
          "la nature de l'envoi, si le colis est fragile ou de valeur, ou si la remise doit se faire en main propre.",
        ],
      },
      {
        heading: "Choisir la zone et la formule",
        paragraphs: [
          "Le prix dépend de la zone où se trouvent les adresses et du délai choisi. Les montants ci-dessous sont TTC, TVA à 20 % comprise. À Paris, la course commence à 28 € TTC. En petite couronne (92, 93, 94), elle commence à 39 € TTC jusqu'à 8 km, puis 2 € TTC par kilomètre supplémentaire. En grande couronne (77, 78, 91, 95), elle commence à 59 € TTC.",
          "Trois formules existent. La formule Normal part dans un délai de 3 h, Urgent de 1 h 30 et Super de 1 h. Le délai court à partir de la remise du colis au coursier, et non à partir du moment où vous validez la commande.",
        ],
        table: {
          head: ["Formule", "Délai", "Prix Paris TTC"],
          rows: [
            ["Normal", "3 h", "28 €"],
            ["Urgent", "1 h 30", "42 €"],
            ["Super", "1 h", "56 €"],
          ],
          note: "Prix de base à Paris, indiqués sur la grille. Le prix exact de votre course s'affiche avant la validation.",
        },
      },
      {
        heading: "Passer la commande étape par étape",
        paragraphs: [
          "La commande se fait en ligne, course par course, sans compte. Si vous expédiez régulièrement, un compte entreprise, ouvert immédiatement, regroupe toutes vos courses au même endroit.",
        ],
        list: [
          "saisir l'adresse d'enlèvement et l'adresse de livraison ;",
          "indiquer le poids, la nature de l'envoi et le contact sur place ;",
          "choisir la formule Normal, Urgent ou Super ;",
          "vérifier le prix affiché avant de valider ;",
          "suivre la course en ligne, de la prise en charge à la remise.",
        ],
      },
      {
        heading: "Quels délais attendre le jour de la course",
        paragraphs: [
          "Le service fonctionne 7 jours sur 7, de 8h à 23h. L'enlèvement a lieu en moins de 45 minutes, sous réserve de disponibilité des coursiers. Ce délai ne couvre pas la livraison : celle-ci dépend de la formule choisie et de la distance.",
          "Pour une échéance stricte, commandez au plus tôt et ne promettez pas de délai à votre client avant d'avoir la confirmation de prise en charge. Si l'heure limite est fixe, comme un dépôt au greffe, vérifiez à l'avance que la course est réaliste en appelant l'équipe.",
        ],
      },
      {
        heading: "Les erreurs qui allongent la course",
        paragraphs: [
          "Les retards viennent rarement du trajet. Ils viennent surtout d'une information manquante au moment de la commande : une adresse sans étage, un destinataire absent sans consigne, un colis qui n'est pas prêt quand le coursier arrive.",
          "Autre erreur fréquente : commander plusieurs courses pour des envois vers la même adresse. Regroupez-les dans une seule commande lorsque le poids le permet, cela réduit le coût total et simplifie la remise.",
        ],
      },
      {
        heading: "Suivi de la course et preuve de remise",
        paragraphs: [
          "Chaque course est suivie en ligne. L'heure de remise et le nom du destinataire sont consignés pendant la course, ce qui sert de preuve en cas de contestation. Pour classer ces preuves, le guide sur l'[archivage des preuves de livraison](/guides/archiver-preuves-de-livraison-bons-de-remise) donne une méthode simple.",
          "Pour comparer le prix d'une course selon la distance, consultez le guide [tarif d'un coursier express en Île-de-France](/guides/tarif-coursier-express-ile-de-france) et la [grille tarifaire](/tarifs).",
        ],
      },
    ],
    faq: [
      {
        question: "Faut-il créer un compte pour commander un coursier ?",
        answer:
          "Non. Vous pouvez commander course par course. Un compte entreprise, ouvert immédiatement, sert si vous expédiez régulièrement et voulez suivre toutes vos courses au même endroit.",
      },
      {
        question: "Quel est le délai d'enlèvement à Paris ?",
        answer:
          "L'enlèvement a lieu en moins de 45 minutes, sous réserve de disponibilité, du lundi au dimanche de 8h à 23h. Le délai de livraison dépend ensuite de la formule choisie : Normal (3 h), Urgent (1 h 30) ou Super (1 h).",
      },
      {
        question: "Quel poids maximum pour une course ?",
        answer:
          "18 kg au maximum par course. Au-delà, la commande est répartie sur plusieurs courses. Pour un envoi très volumineux, un coursier à deux-roues n'est pas adapté.",
      },
      {
        question: "Le prix est-il connu avant la commande ?",
        answer:
          "Oui. Le prix de votre course s'affiche avant la validation, en fonction de la zone, de la distance et de la formule choisie. Les tarifs de base sont sur la [grille tarifaire](/tarifs).",
      },
    ],
    service: { href: "/services/coursier-express-paris", label: "Coursier express Paris" },
    published: "2026-12-24",
  },
  {
    slug: "devis-coursier-entreprise-paris",
    title: "Devis coursier pour entreprise : les informations à donner",
    h1: "Devis coursier à Paris : les informations à donner pour un prix juste",
    seoTitle: "Devis coursier à Paris : les informations à donner",
    description:
      "Devis coursier pour entreprise à Paris : quand il est utile, quelles informations donner, un modèle de demande à copier et les points à vérifier.",
    summary:
      "Quand demander un devis de coursier, quoi indiquer dans la demande, un modèle à copier et les points à vérifier avant d'accepter.",
    intro:
      "Une demande de devis trop vague revient avec des questions, ou avec un prix qui ne correspond pas au besoin réel. Pour une course isolée, le devis est d'ailleurs souvent inutile : le prix s'affiche en ligne. Ce guide indique dans quels cas en demander un, quelles informations fournir et comment lire la réponse.",
    sections: [
      {
        heading: "Course ponctuelle ou besoin régulier : faut-il un devis ?",
        paragraphs: [
          "Chez One Connexion, une course ponctuelle n'a pas besoin de devis. Vous saisissez l'adresse d'enlèvement, l'adresse de livraison et le délai, et le prix s'affiche avant la validation. Le devis sert quand le prix dépend d'une organisation à étudier.",
        ],
        table: {
          head: ["Votre besoin", "Comment obtenir le prix"],
          rows: [
            ["Une course à Paris ou en Île-de-France", "Affiché en ligne avant la commande"],
            ["Des courses fréquentes, à des adresses variables", "Grille tarifaire, puis tarif dégressif selon le volume avec un compte entreprise"],
            ["Une navette ou une tournée à jours et heures fixes", "Sur devis, selon les adresses, les arrêts, les horaires et le volume"],
            ["Une intervention en dehors de la plage 8h-23h", "Sur devis, après étude de la demande"],
          ],
          prose: true,
        },
      },
      {
        heading: "Les informations à donner dans la demande",
        paragraphs: [
          "Le prix d'une course dépend de la zone et du délai. Celui d'une tournée dépend aussi du nombre d'arrêts, des horaires et du volume. Une demande complète tient en quelques lignes :",
        ],
        list: [
          "les adresses complètes d'enlèvement et de livraison, avec le code postal ;",
          "la nature des envois : plis, dossiers, colis, matériel fragile ;",
          "le poids et les dimensions du plus gros colis, car une course est limitée à 18 kg dans un top-case de 60 × 40 cm ;",
          "la fréquence : nombre de courses par semaine ou par mois, jours concernés ;",
          "les horaires : heure à laquelle l'envoi est prêt et heure limite de remise ;",
          "les conditions d'accès : code, étage, accueil, quai, badge visiteur ;",
          "les consignes de remise : en main propre, à l'accueil, à une personne nommée.",
        ],
        after: [
          "Si votre volume varie, donnez une fourchette et précisez les périodes chargées. Une moyenne seule masque les semaines où vous avez besoin de deux fois plus de passages.",
        ],
      },
      {
        heading: "Un modèle de demande à copier",
        paragraphs: [
          "Voici une demande type pour une navette entre deux sites. L'exemple est fictif : remplacez chaque élément par le vôtre.",
          "« Bonjour, nous cherchons un coursier pour une navette entre notre siège (Paris 8e, 75008) et notre agence de Montreuil (93100). Passage du lundi au vendredi, enlèvement à 17h, remise avant 19h. Envois : une à trois pochettes de courrier, moins de 5 kg au total. Remise à l'accueil, contre le nom de la personne qui reçoit. Début souhaité : le premier lundi du mois prochain. Pouvez-vous nous indiquer le prix par passage, TTC et HT, et les conditions pour modifier ou annuler un passage ? »",
          "La demande peut passer par le [formulaire de contact](/contact), avec une réponse sous 2 h ouvrées. Pour une [tournée régulière](/services/tournees-regulieres), vous pouvez aussi décrire le trajet depuis votre espace client, dans l'onglet Navettes.",
        ],
      },
      {
        heading: "Estimer le montant avant de recevoir la réponse",
        paragraphs: [
          "La grille des courses ponctuelles donne un repère. En Normal (3 h), comptez 28 € TTC dans Paris et 39 € TTC en petite couronne jusqu'à 8 km de route, puis 2 € TTC par kilomètre en plus. Une course de 15 km en petite couronne revient ainsi à 53 € TTC : 39 € plus 7 km à 2 €. En grande couronne, le prix suit la distance depuis Paris, à partir de 59 € TTC.",
          "Le délai Urgent (1 h 30) coûte 1,5 fois le prix Normal, le Super (1 h) 2 fois. Un enlèvement à partir de 20h ajoute 12 € TTC, une seule fois par course. Les montants à jour sont sur la [grille tarifaire](/tarifs).",
          "Une tournée régulière se facture au passage, moins cher qu'une course ponctuelle, parce que le trajet et les horaires sont connus d'avance. Le montant exact figure sur le devis.",
        ],
      },
      {
        heading: "Ce qu'il faut vérifier avant d'accepter un devis",
        paragraphs: [
          "Deux devis ne se comparent que s'ils répondent à la même demande. Envoyez donc le même texte à chaque prestataire, puis relisez ces points :",
        ],
        list: [
          "le prix est-il indiqué HT ou TTC ? Avec une TVA à 20 %, 28 € TTC correspondent à 23,33 € HT ;",
          "le prix vaut-il par passage, par arrêt ou par mois ?",
          "à partir de quel moment le délai commence-t-il : la commande ou la remise du colis au coursier ?",
          "les suppléments sont-ils écrits : soirée, attente, adresse en plus, poids ?",
          "que se passe-t-il si le destinataire est absent ?",
          "quelle preuve de remise recevez-vous, et où la retrouver ?",
          "quel est le délai de paiement ?",
        ],
        after: [
          "Un point absent du devis n'est pas forcément un piège, mais demandez une réponse écrite avant de signer. Pour comprendre ce qui compose le montant, le guide sur le [prix d'un coursier express à Paris](/guides/prix-coursier-express-paris) détaille chaque critère.",
        ],
      },
      {
        heading: "Après l'accord : démarrer sans perdre de temps",
        paragraphs: [
          "L'ouverture d'un [compte entreprise](/services/compte-entreprise) est immédiate, en ligne, avec votre SIRET. Les factures se règlent sous 30 jours. Si plusieurs services ou sites expédient, chacun peut avoir son propre compte avec le même SIRET et recevoir ses factures séparément.",
          "Avant le premier passage d'une tournée, transmettez les noms et numéros des contacts sur chaque site, et prévenez les accueils. Après quelques semaines, comparez le volume réel à celui annoncé dans la demande. S'il a changé, demandez une mise à jour du devis.",
        ],
      },
    ],
    faq: [
      {
        question: "Faut-il un devis pour une seule course ?",
        answer:
          "Non. Le prix s'affiche en ligne dès que vous avez saisi les deux adresses et le délai, avant de valider la commande.",
      },
      {
        question: "Sous quel délai reçoit-on une réponse ?",
        answer:
          "Une demande envoyée par le formulaire de contact reçoit une réponse sous 2 h ouvrées. Pour une course urgente, appelez directement l'équipe.",
      },
      {
        question: "Le poids des colis change-t-il le prix ?",
        answer:
          "Non, jusqu'à 18 kg par course. Au-delà, l'envoi est réparti sur plusieurs courses. Indiquez tout de même le poids et les dimensions dans la demande, pour vérifier que l'envoi tient dans un top-case.",
      },
      {
        question: "Peut-on obtenir un tarif dégressif ?",
        answer:
          "Oui, avec un compte entreprise, selon le volume mensuel de courses. Précisez votre volume habituel dans la demande.",
      },
      {
        question: "Peut-on modifier une tournée après le devis ?",
        answer:
          "Oui. Un horaire peut être ajusté ponctuellement en appelant votre coordinateur, avec quelques heures de prévenance. Si le changement modifie le prix de la tournée, un nouveau devis vous est envoyé.",
      },
    ],
    service: { href: "/services/tournees-regulieres", label: "Tournées régulières" },
    published: "2027-01-01",
  },
];


export const GUIDE_SLUGS = GUIDES.map((g) => g.slug);
export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
