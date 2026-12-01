/**
 * lib/zones/rewrites.ts
 * Neuf communes de grande couronne réécrites à la main (décembre 2026), sur le modèle de Villejuif :
 * texte propre à la ville, aucun prix (ils vivent sur /tarifs), faits publics uniquement,
 * aucune entreprise citée comme cliente. Une commune n'entre dans l'index (sitemap + balise robots)
 * qu'en étant listée dans REWRITTEN_CITY_SLUGS (data.ts) : elle doit donc avoir son entrée ici.
 */
import type { ExtraZoneContent, LocalZoneContent } from "./types";

export const LOCAL_REWRITES: Record<string, LocalZoneContent> = {
  "corbeil-essonnes": {
    landmarks: ["Centre hospitalier Sud Francilien", "Grands Moulins de Corbeil", "Cathédrale Saint-Spire", "Seine", "RER D Corbeil-Essonnes", "A6"],
    intro: "À Corbeil-Essonnes, on livre surtout autour du centre hospitalier Sud Francilien, l'un des plus grands hôpitaux de la région, et dans le centre-ville au bord de la Seine. Les Grands Moulins et la cathédrale Saint-Spire donnent le ton : une vieille ville, des cabinets et des PME.",
    logisticsContext: "L'hôpital est sur un grand site avec plusieurs entrées, à l'écart du centre. La Seine et la voie ferrée limitent les passages. Selon la destination (hôpital, centre ou zone d'activité), le coursier n'emprunte pas le même chemin.",
    keyClients: ["Centre hospitalier Sud Francilien", "Cabinets et laboratoires", "PME des zones d'activité", "Commerces du centre"],
    localGuide: {
      title: "Corbeil-Essonnes : un grand hôpital et un centre au bord de la Seine",
      paragraphs: [
        "Le Sud Francilien compte de nombreux services et laboratoires. Un colis adressé « à l'hôpital » sans service ni bâtiment attend longtemps à l'accueil. Donnez-nous le service, l'étage et un numéro joignable. Pour un prélèvement, dites aussi la température de conservation et combien de temps il peut tenir.",
        "Dans le centre, autour de la cathédrale, ce sont des cabinets, des commerces et des PME : des plis, des documents, des colis légers, remis en main propre. Pour des échanges réguliers avec Paris, une tournée à créneaux fixes évite de commander à chaque fois.",
      ],
    },
    faq: [
      { q: "Livrez-vous au centre hospitalier Sud Francilien ?", a: "Oui. Donnez le service, le bâtiment et un contact sur place : le site est grand et les entrées sont nombreuses." },
      { q: "Transportez-vous des prélèvements de Corbeil vers Paris ?", a: "Oui, en course dédiée, avec un contenant isotherme si besoin. Indiquez la température et le temps que l'échantillon peut tenir." },
      { q: "Livrez-vous dans le centre de Corbeil-Essonnes ?", a: "Oui. Donnez le numéro, l'étage et un contact : le centre ancien est dense et le stationnement rare." },
    ],
  },

  "juvisy-sur-orge": {
    landmarks: ["Gare de Juvisy", "Observatoire Camille-Flammarion", "Seine", "Orge", "RER C et D", "Aéroport d'Orly (proche)"],
    intro: "Juvisy-sur-Orge est un carrefour ferroviaire du sud de Paris : le RER C et le RER D s'y croisent. La ville s'étend entre la Seine et l'Orge, avec l'observatoire de Camille Flammarion sur les hauteurs et l'aéroport d'Orly à quelques kilomètres.",
    logisticsContext: "Tout s'organise autour de la gare, et la voie ferrée coupe la ville en deux avec peu de passages. Savoir de quel côté de la gare se trouve l'adresse change le trajet du coursier.",
    keyClients: ["Commerces autour de la gare", "Cabinets et professions libérales", "PME", "Prestataires liés à Orly"],
    localGuide: {
      title: "Juvisy-sur-Orge : la gare au centre de la ville",
      paragraphs: [
        "À Juvisy, une adresse proche de la gare peut être côté Seine ou côté Orge, et passer de l'un à l'autre demande un détour. Dites-nous de quel côté de la voie se trouve le bâtiment : le coursier évite le passage souterrain ou le pont de trop.",
        "Les envois d'ici sont des plis, des documents et des colis légers entre cabinets, commerces et PME. Pour un envoi vers Orly, précisez le terminal ou le bâtiment et l'heure limite : certains accès sont contrôlés.",
      ],
    },
    faq: [
      { q: "Livrez-vous des deux côtés de la gare de Juvisy ?", a: "Oui. Précisez le côté de la voie et la rue pour fixer le bon trajet." },
      { q: "Pouvez-vous livrer à Orly depuis Juvisy ?", a: "Oui. Donnez le terminal ou le bâtiment, l'heure limite et un contact sur place." },
      { q: "Livrez-vous à Athis-Mons ou Viry-Châtillon depuis Juvisy ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
    ],
  },

  ermont: {
    landmarks: ["Gare d'Ermont-Eaubonne", "RER C et ligne H", "Eaubonne (limite)", "Enghien-les-Bains (limite)", "A115", "Centre-ville"],
    intro: "Ermont, dans le Val-d'Oise, s'organise autour de la gare d'Ermont-Eaubonne, où se croisent le RER C et la ligne H du Transilien. La ville touche Eaubonne et Enghien-les-Bains, et c'est une commune de cabinets, de commerces et de petites entreprises.",
    logisticsContext: "La gare est le centre de la commune, et la voie ferrée la coupe avec peu de passages. Aux heures de pointe, les abords sont saturés. Le coursier choisit le côté de la voie selon l'adresse.",
    keyClients: ["Commerces autour de la gare", "Cabinets médicaux et paramédicaux", "Professions libérales", "PME de services"],
    localGuide: {
      title: "Ermont : une gare qui commande les trajets",
      paragraphs: [
        "À Ermont, dire si l'adresse est au nord ou au sud de la voie ferrée fait gagner du temps : les ponts sont rares et le détour compte. Donnez la rue, le numéro et le côté de la gare.",
        "Les envois d'ici sont des plis, des documents et des colis légers entre cabinets, commerces et PME, souvent vers Paris, Eaubonne ou Enghien-les-Bains. La remise se fait en main propre, avec le nom de la personne et l'heure.",
      ],
    },
    faq: [
      { q: "Livrez-vous des deux côtés de la gare d'Ermont ?", a: "Oui. Précisez le côté de la voie et la rue." },
      { q: "Livrez-vous à Enghien-les-Bains ou Eaubonne depuis Ermont ?", a: "Oui, les trois communes se touchent : les courses sont très courtes." },
      { q: "Transportez-vous des prélèvements depuis un cabinet d'Ermont ?", a: "Oui, en course dédiée. Indiquez la température de conservation et l'heure limite d'arrivée au laboratoire." },
    ],
  },

  "velizy-villacoublay": {
    landmarks: ["Vélizy 2", "Base aérienne de Villacoublay", "Tramway T6", "A86", "N118", "Zones d'activité"],
    intro: "Vélizy-Villacoublay, dans les Yvelines, tient à la fois d'un grand centre commercial (Vélizy 2), de vastes zones d'activité et d'une base aérienne. La ville est collée aux Hauts-de-Seine, entre Meudon et Versailles.",
    logisticsContext: "Les zones d'activité ont de larges voies, des ronds-points et des portails qui se ressemblent. La base de Villacoublay est un site à accès contrôlé. Le tramway T6, l'A86 et la N118 servent de repères.",
    keyClients: ["Entreprises des zones d'activité", "Magasins du centre commercial", "Bureaux et sièges régionaux", "Prestataires de services"],
    localGuide: {
      title: "Vélizy-Villacoublay : zones d'activité, centre commercial et base aérienne",
      paragraphs: [
        "Dans les zones d'activité, les bâtiments se ressemblent : donnez le nom de l'entreprise, le numéro de la voie, le bâtiment et un contact à l'accueil. Sans cela, une course peut perdre un quart d'heure à chercher le bon portail.",
        "Dans le centre commercial, la livraison passe par l'entrée de service, pas par les allées. Indiquez l'enseigne, le numéro de lot et le responsable du magasin. Pour la base de Villacoublay, l'accès est réglementé : le destinataire doit être prévenu de la venue du coursier.",
      ],
    },
    faq: [
      { q: "Livrez-vous dans un magasin de Vélizy 2 ?", a: "Oui. Donnez l'enseigne, le lot et un contact : l'entrée de service est distincte de celle du public." },
      { q: "Pouvez-vous livrer sur un site à accès contrôlé ?", a: "Oui, à l'accueil indiqué, à condition que le destinataire soit prévenu." },
      { q: "Livrez-vous à Meudon ou Versailles depuis Vélizy ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
    ],
  },

  meaux: {
    landmarks: ["Cathédrale Saint-Étienne", "Musée de la Grande Guerre", "Marne", "Canal de l'Ourcq", "Gare de Meaux", "Centre hospitalier"],
    intro: "Meaux, en Seine-et-Marne, est une ville historique sur la Marne, connue pour sa cathédrale, son brie et le musée de la Grande Guerre. Elle compte un centre hospitalier et un tissu de commerces, de cabinets et de producteurs.",
    logisticsContext: "Meaux est bien au-delà de la petite couronne : le trajet depuis ou vers Paris est un vrai trajet. La Marne et le canal de l'Ourcq limitent les passages dans la ville. Un créneau de livraison se planifie avec de la marge.",
    keyClients: ["Centre hospitalier", "Musée de la Grande Guerre", "Producteurs et négociants", "Cabinets et commerces du centre"],
    localGuide: {
      title: "Meaux : une ville à l'est, loin de Paris",
      paragraphs: [
        "Entre Paris et Meaux, le temps de route pèse. Dites-nous l'heure à laquelle le colis doit arriver : on vous confirme avant de partir que c'est faisable, plutôt que d'accepter puis de s'excuser. Pour une urgence, une course immédiate part dans l'heure.",
        "Le centre hospitalier échange avec les laboratoires parisiens. Pour un prélèvement, donnez le service, la température de conservation et le temps que l'échantillon peut tenir. Dans le centre-ville, autour de la cathédrale, les envois sont des plis et des documents remis en main propre.",
      ],
    },
    faq: [
      { q: "Pouvez-vous livrer entre Paris et Meaux en urgence ?", a: "Oui, en course immédiate. On confirme la faisabilité et l'heure d'arrivée avant d'engager le coursier." },
      { q: "Transportez-vous des prélèvements depuis le centre hospitalier de Meaux ?", a: "Oui, en course dédiée, avec un contenant isotherme si besoin." },
      { q: "Livrez-vous dans le centre ancien de Meaux ?", a: "Oui. Donnez le numéro, le point de remise et un contact." },
    ],
  },

  "saint-germain-en-laye": {
    landmarks: ["Château de Saint-Germain-en-Laye", "Musée d'archéologie nationale", "Grande Terrasse", "Forêt de Saint-Germain", "RER A", "Centre hospitalier intercommunal"],
    intro: "Saint-Germain-en-Laye, dans les Yvelines, est une ville résidentielle et bourgeoise, terminus du RER A. Son château abrite le musée d'archéologie nationale, sa grande terrasse domine la Seine, et la forêt la borde à l'ouest.",
    logisticsContext: "Le centre est en partie piéton autour du château, et la forêt impose des routes sinueuses. Le RER A relie vite La Défense et Paris, mais par la route le trajet est plus long. Le coursier choisit l'itinéraire selon la destination.",
    keyClients: ["Cabinets d'avocats, de notaires et de santé", "Musée d'archéologie nationale", "Centre hospitalier intercommunal", "Hôtels et commerces du centre"],
    localGuide: {
      title: "Saint-Germain-en-Laye : cabinets, musée et centre piéton",
      paragraphs: [
        "La ville concentre des cabinets, des études et des professionnels de santé qui échangent des documents confidentiels avec Paris. La remise se fait en main propre, avec le nom du destinataire et l'heure consignés.",
        "Autour du château, les rues sont en partie piétonnes : donnez le numéro, le point de remise et un contact joignable. Pour le musée d'archéologie nationale, indiquez le service, les dimensions de l'envoi et la personne qui le réceptionne.",
      ],
    },
    faq: [
      { q: "Pouvez-vous remettre un pli confidentiel à un cabinet de Saint-Germain-en-Laye ?", a: "Oui, en course dédiée, remis en main propre avec un justificatif de remise horodaté." },
      { q: "Livrez-vous au musée d'archéologie nationale ?", a: "Oui, à l'entrée prévue pour les livraisons, avec le nom du destinataire et un contact." },
      { q: "Transportez-vous des prélèvements vers un laboratoire parisien ?", a: "Oui, en course dédiée. Indiquez la température de conservation et l'heure limite d'arrivée." },
    ],
  },

  fontainebleau: {
    landmarks: ["Château de Fontainebleau", "Forêt de Fontainebleau", "INSEAD", "Gare de Fontainebleau-Avon", "Centre hospitalier", "Centre-ville"],
    intro: "Fontainebleau, au sud de la Seine-et-Marne, est connue pour son château classé à l'UNESCO et sa forêt. La ville accueille aussi une grande école de commerce internationale, un centre hospitalier et des hôtels particuliers.",
    logisticsContext: "Fontainebleau est à plus d'une heure de Paris, entourée de forêt, et on y arrive par l'A6 ou la N7. En saison, les rues du centre sont chargées de visiteurs. Un envoi se planifie avec de la marge.",
    keyClients: ["Château de Fontainebleau", "École de commerce internationale", "Hôtels", "Centre hospitalier"],
    localGuide: {
      title: "Fontainebleau : château, forêt et école internationale",
      paragraphs: [
        "Pour livrer à Fontainebleau, il faut compter plus d'une heure de route depuis Paris. Les envois urgents y sont des documents, des pièces ou des échantillons. Donnez-nous l'heure limite : on confirme que c'est faisable avant de partir.",
        "L'école, les hôtels et les cabinets du centre reçoivent des colis et des documents soignés. Indiquez le bâtiment, le service et un contact. La remise se fait en main propre, avec le nom de la personne et l'heure. Pour le château, la livraison passe par l'accès réservé aux livraisons, jamais par l'entrée des visiteurs.",
      ],
    },
    faq: [
      { q: "Pouvez-vous livrer à Fontainebleau le jour même depuis Paris ?", a: "Oui, en course immédiate ou planifiée. On confirme la faisabilité avant le départ." },
      { q: "Livrez-vous au château de Fontainebleau ?", a: "Oui, à l'accès prévu pour les livraisons, avec le nom du destinataire et un contact." },
      { q: "Livrez-vous à Avon ou à Samois-sur-Seine depuis Fontainebleau ?", a: "Oui, ce sont des communes voisines. Donnez l'adresse exacte." },
    ],
  },

  houilles: {
    landmarks: ["Gare de Houilles-Carrières-sur-Seine", "Sartrouville (limite)", "Carrières-sur-Seine (limite)", "Boucle de Montesson", "A86 (proche)", "Centre-ville"],
    intro: "Houilles, dans les Yvelines, est dans la boucle de la Seine, entre Sartrouville et Carrières-sur-Seine. La ligne J du Transilien la relie à Paris Saint-Lazare, et la ville mêle un centre commerçant et de grands quartiers pavillonnaires.",
    logisticsContext: "La boucle de la Seine limite les accès : pour rejoindre Paris, tout passe par quelques ponts, qui se bouchent aux heures de pointe. Le deux-roues gagne du temps sur ces passages.",
    keyClients: ["Commerces autour de la gare", "Cabinets médicaux", "Professions libérales", "PME locales"],
    localGuide: {
      title: "Houilles : dans la boucle de la Seine",
      paragraphs: [
        "Pour rejoindre Paris depuis Houilles, on passe par des ponts qui se chargent le matin et le soir. Dites-nous l'heure à laquelle le colis doit arriver : on planifie le départ en tenant compte du trafic.",
        "Les cabinets, commerces et PME de la ville envoient des plis, des documents et des prélèvements, vers Paris comme vers les communes voisines. Pour un prélèvement, donnez la température de conservation et le temps que l'échantillon peut tenir.",
      ],
    },
    faq: [
      { q: "Les ponts de la boucle de la Seine retardent-ils les courses ?", a: "Ils concentrent le trafic aux heures de pointe. On en tient compte en planifiant le départ." },
      { q: "Transportez-vous des prélèvements depuis un cabinet de Houilles ?", a: "Oui, en course dédiée, avec un contenant isotherme si besoin." },
      { q: "Livrez-vous à Sartrouville ou Carrières-sur-Seine depuis Houilles ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
    ],
  },

  "lagny-sur-marne": {
    landmarks: ["Abbaye de Lagny", "Marne", "Gare de Lagny-Thorigny", "A4", "Thorigny-sur-Marne (limite)", "Chelles (proche)"],
    intro: "Lagny-sur-Marne, en Seine-et-Marne, est une petite ville historique de la vallée de la Marne, bâtie autour de son abbaye. La ligne P du Transilien la dessert, et elle reste un pôle de commerces et d'artisans pour les communes voisines.",
    logisticsContext: "Le centre est médiéval, avec des rues étroites et peu de stationnement, et la Marne se traverse par des ponts. L'A4 passe à proximité. Pour une adresse du centre, le deux-roues évite la chasse à la place.",
    keyClients: ["Commerces du centre", "Artisans", "Cabinets libéraux", "PME locales"],
    localGuide: {
      title: "Lagny-sur-Marne : un centre ancien au bord de la Marne",
      paragraphs: [
        "Dans le centre de Lagny, les rues sont étroites et souvent piétonnes. Donnez le numéro, le point de remise et un contact joignable. Pour un commerce, dites si la livraison peut se faire par l'arrière.",
        "Les artisans et commerçants envoient des plis, des colis légers et des documents vers Paris et la Seine-et-Marne. Une course dédiée évite les ruptures de charge : le même coursier prend et remet.",
      ],
    },
    faq: [
      { q: "Livrez-vous dans le centre ancien de Lagny ?", a: "Oui. Donnez le numéro, le point de remise et un contact." },
      { q: "Livrez-vous à Thorigny-sur-Marne ou Chelles depuis Lagny ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
      { q: "Quel délai vers Paris depuis Lagny ?", a: "On le confirme à la commande, selon l'heure et la destination, avant d'engager le coursier." },
    ],
  },
};

export const EXTRA_REWRITES: Record<string, ExtraZoneContent> = {
  "corbeil-essonnes": {
    cases: [
      { title: "Un prélèvement pour un laboratoire parisien", body: "Un cabinet du centre confie un prélèvement à un laboratoire de Paris. Le coursier le prend dans un contenant isotherme et le remet directement au service." },
      { title: "Un dossier pour un service de l'hôpital", body: "Un dossier doit arriver au secrétariat d'un service du centre hospitalier avant la fin de matinée. Le coursier le remet en main propre contre signature." },
      { title: "Un pli entre deux cabinets", body: "Un cabinet du centre envoie un acte à un confrère de la zone d'activité. La course est dédiée, sans arrêt intermédiaire." },
    ],
    tips: [
      "À l'hôpital : le service, le bâtiment et un numéro joignable.",
      "Pour un prélèvement : la température et le temps qu'il peut tenir.",
      "Dans le centre : le numéro, l'étage et le code d'accès.",
    ],
    faq: [
      { q: "Livrez-vous à Évry depuis Corbeil-Essonnes ?", a: "Oui, les deux villes sont voisines." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  "juvisy-sur-orge": {
    cases: [
      { title: "Un pli côté Orge, un autre côté Seine", body: "Un cabinet fait partir deux plis de part et d'autre de la gare. Le coursier connaît les passages et ne refait pas le tour par la voie." },
      { title: "Une pièce pour un prestataire d'Orly", body: "Une PME envoie une pièce à un prestataire installé près de l'aéroport. Le coursier la remet à l'accueil indiqué, contre signature." },
      { title: "Un colis léger vers Paris", body: "Un commerce du centre expédie un colis à un client parisien. Un seul coursier prend et remet." },
    ],
    tips: [
      "Le côté de la voie ferrée (Seine ou Orge) avec la rue.",
      "Pour Orly : le bâtiment, l'accueil et l'heure limite.",
      "Un contact joignable le jour de la livraison.",
    ],
    faq: [
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  ermont: {
    cases: [
      { title: "Un prélèvement pour un laboratoire", body: "Un cabinet d'Ermont envoie un prélèvement avant la dernière levée d'un laboratoire. Le coursier le prend en contenant isotherme." },
      { title: "Un contrat entre Ermont et Enghien", body: "Un contrat doit être signé le jour même par un client d'Enghien-les-Bains. La course est courte et la remise se fait en main propre." },
      { title: "Un colis de commerçant", body: "Un commerce proche de la gare expédie une commande à un client parisien. Un seul coursier prend et remet." },
    ],
    tips: [
      "Le côté de la voie (nord ou sud) et la rue.",
      "Évitez de donner un rendez-vous dans la gare aux heures de pointe.",
      "Pour un prélèvement : la température et l'heure limite.",
    ],
    faq: [
      { q: "Peut-on prévoir une tournée régulière ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  "velizy-villacoublay": {
    cases: [
      { title: "Une pièce pour une entreprise de la zone", body: "Une entreprise d'une zone d'activité attend une pièce d'un fournisseur parisien. Le coursier la remet à l'accueil, au bon bâtiment." },
      { title: "Un colis pour un magasin du centre commercial", body: "Un magasin attend un réassort. Le coursier passe par l'entrée de service et remet au responsable." },
      { title: "Un document pour un site à accès contrôlé", body: "Un document est destiné à une personne d'un site réglementé. Le destinataire est prévenu, le coursier est attendu à l'accueil." },
    ],
    tips: [
      "Le nom de l'entreprise, la voie et le bâtiment.",
      "Pour le centre commercial : l'enseigne, le lot et le responsable.",
      "Pour un site contrôlé : prévenez le destinataire.",
    ],
    faq: [
      { q: "Livrez-vous le samedi ?", a: "Oui, les courses sont assurées 7j/7. Le week-end, le trafic autour du centre commercial est dense : prévoyez de la marge." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  meaux: {
    cases: [
      { title: "Un prélèvement avant la fermeture d'un laboratoire", body: "Un service du centre hospitalier doit faire parvenir un prélèvement à un laboratoire parisien avant sa fermeture. La course part dès la confirmation." },
      { title: "Un acte à déposer à Paris", body: "Un cabinet de Meaux doit déposer un acte à Paris dans l'après-midi. On confirme l'heure d'arrivée avant de partir." },
      { title: "Un colis de producteur", body: "Un producteur envoie un colis à un client parisien. Le coursier prend et remet, sans ruptures de charge." },
    ],
    tips: [
      "L'heure à laquelle l'envoi doit arriver : on confirme avant de partir.",
      "Pour un prélèvement : le service, la température et la durée de tenue.",
      "Une adresse précise : Meaux est étendue.",
    ],
    faq: [
      { q: "Peut-on prévoir une tournée régulière entre Meaux et Paris ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  "saint-germain-en-laye": {
    cases: [
      { title: "Un pli confidentiel pour une étude", body: "Une étude de Saint-Germain envoie un acte à signer à un client parisien. La remise se fait en main propre, avec le nom et l'heure." },
      { title: "Une pièce pour le musée", body: "Le musée attend un document ou une pièce de petite taille d'un partenaire parisien. Le coursier remet à la personne désignée." },
      { title: "Un prélèvement vers Paris", body: "Un cabinet envoie un prélèvement à un laboratoire parisien avant l'heure limite. Le contenant est isotherme." },
    ],
    tips: [
      "Le nom du destinataire et un contact joignable.",
      "Autour du château : le numéro et le point de remise.",
      "Pour un envoi volumineux : les dimensions et le poids.",
    ],
    faq: [
      { q: "Livrez-vous au Pecq ou au Vésinet depuis Saint-Germain-en-Laye ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  fontainebleau: {
    cases: [
      { title: "Un document pour l'école", body: "Un document attend d'être remis à un service de l'école avant la fin de matinée. Le coursier part de Paris et le remet en main propre." },
      { title: "Un colis pour un hôtel", body: "Un hôtel attend un colis soigné d'un fournisseur parisien. Le coursier le remet à la réception, contre signature." },
      { title: "Un prélèvement", body: "Un cabinet envoie un prélèvement à un laboratoire parisien. La course est dédiée, avec un contenant isotherme." },
    ],
    tips: [
      "L'heure limite : le trajet dépasse l'heure, mieux vaut la donner tôt.",
      "En saison : prévoyez de la marge dans le centre.",
      "Pour le château : l'accès réservé aux livraisons et un contact.",
    ],
    faq: [
      { q: "Peut-on prévoir un envoi planifié depuis Paris ?", a: "Oui, à l'heure choisie, avec confirmation la veille." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  houilles: {
    cases: [
      { title: "Un prélèvement vers Paris", body: "Un cabinet de Houilles confie un prélèvement à un laboratoire parisien. Le coursier évite les ponts chargés en choisissant l'heure de départ." },
      { title: "Un pli entre Houilles et Sartrouville", body: "Deux professions libérales voisines s'échangent un document. La course dure quelques minutes." },
      { title: "Un colis de commerçant", body: "Un commerce proche de la gare expédie une commande à un client de Paris. Le même coursier prend et remet." },
    ],
    tips: [
      "L'heure d'arrivée voulue : on tient compte des ponts aux heures de pointe.",
      "La rue et le numéro : les quartiers pavillonnaires sont étendus.",
      "Pour un prélèvement : la température et la durée de tenue.",
    ],
    faq: [
      { q: "Peut-on prévoir une tournée régulière ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  "lagny-sur-marne": {
    cases: [
      { title: "Un colis d'artisan", body: "Un artisan du centre expédie une pièce à un client parisien. Le coursier la prend à l'atelier et la remet en main propre." },
      { title: "Un pli pour un cabinet", body: "Un cabinet libéral envoie un document à un confrère de Paris. La remise est tracée." },
      { title: "Une commande de commerçant", body: "Un commerce du centre livre un client de Thorigny-sur-Marne. La course est courte, par l'arrière si besoin." },
    ],
    tips: [
      "Le numéro et le point de remise : les rues du centre sont étroites.",
      "Dites si la livraison peut se faire par l'arrière du commerce.",
      "Un contact joignable le jour de la course.",
    ],
    faq: [
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
};
