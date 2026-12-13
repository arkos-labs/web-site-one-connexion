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
      { q: "Faites-vous du transport express à Ermont et à Eaubonne ?", a: "Oui. Un coursier deux-roues prend votre envoi à Ermont ou à Eaubonne et le remet directement au destinataire, sans arrêt intermédiaire. Pour une échéance serrée, choisissez la formule Urgent (1 h 30) ou Super (1 h)." },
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

  nanterre: {
    landmarks: ["Préfecture des Hauts-de-Seine", "Tribunal judiciaire de Nanterre", "Université Paris Nanterre", "Paris La Défense Arena", "Parc André-Malraux", "RER A"],
    intro: "Nanterre est la préfecture des Hauts-de-Seine. On y livre surtout le tribunal judiciaire et la préfecture, l'université Paris Nanterre et la Paris La Défense Arena, avec le quartier d'affaires de La Défense qui prolonge la ville à l'est.",
    logisticsContext: "Le RER A, l'A14 et l'A86 se croisent à Nanterre, et les accès à La Défense saturent aux heures de pointe. La commune est très étendue : une adresse précise et un point de remise évitent de chercher en route.",
    keyClients: ["Tribunal judiciaire", "Préfecture des Hauts-de-Seine", "Université Paris Nanterre", "Cabinets et PME de la ville"],
    localGuide: {
      title: "Nanterre : justice, administration et campus",
      paragraphs: [
        "Pour un cabinet d'avocats ou une étude des Hauts-de-Seine, Nanterre est d'abord l'adresse du tribunal judiciaire : les dépôts de pièces se jouent à l'heure près. Donnez-nous le service destinataire et l'heure limite : c'est elle qui fixe l'heure de départ du coursier.",
        "L'université est un grand campus : indiquez le bâtiment, le service et un contact sur place. Les soirs de concert ou de match à la Paris La Défense Arena, la circulation autour change l'itinéraire : prévenez-nous si l'envoi tombe ce jour-là.",
      ],
    },
    faq: [
      { q: "Pouvez-vous déposer un acte au tribunal judiciaire de Nanterre ?", a: "Oui, en course dédiée, remis en main propre avec un justificatif horodaté. Précisez le service et l'heure limite de dépôt." },
      { q: "Livrez-vous à l'université Paris Nanterre ?", a: "Oui. Indiquez le bâtiment, le service et un contact : le campus est vaste." },
      { q: "Livrez-vous à La Défense depuis Nanterre ?", a: "Oui, c'est tout proche. Pour une tour, donnez l'entreprise, l'étage et un contact." },
    ],
  },

  courbevoie: {
    landmarks: ["La Défense (partie ouest)", "Faubourg de l'Arche", "Gare de Courbevoie", "Charras", "Pont de Neuilly", "Seine"],
    intro: "Courbevoie occupe une grande partie de La Défense, avec ses tours et ses sièges. Côté Seine, la ville change : quartiers de bureaux et de logements autour de Charras et de la gare de Courbevoie, collés à Neuilly et à Paris 17e.",
    logisticsContext: "Dans une tour, la remise passe par un accueil, un badge et un ascenseur. Ailleurs dans la ville, la circulation est celle d'une commune dense. Le deux-roues relie les deux sans chercher de stationnement.",
    keyClients: ["Entreprises des tours de La Défense", "Faubourg de l'Arche", "Cabinets et PME de services", "Commerces de Charras"],
    localGuide: {
      title: "Courbevoie : livrer dans une tour de La Défense",
      paragraphs: [
        "Dans une tour, on ne remet pas un pli à la porte : on passe par l'accueil. Donnez le nom du destinataire, l'entreprise, l'étage et un numéro joignable : le coursier est annoncé comme un visiteur attendu.",
        "Hors de La Défense, les courses vers Neuilly, Levallois ou Paris 17e sont très courtes. C'est là que le deux-roues gagne le plus, sur une adresse voisine que la voiture atteint après un long détour.",
      ],
    },
    faq: [
      { q: "Comment se passe une remise dans une tour de La Défense ?", a: "Le coursier se présente à l'accueil avec le nom du destinataire. Donnez l'étage, l'entreprise et un contact direct pour qu'il soit annoncé." },
      { q: "Livrez-vous les colis volumineux dans les tours ?", a: "Notre flotte est en deux-roues, avec un top-case de 18 kg maximum. Au-delà, appelez-nous avant de commander." },
      { q: "Livrez-vous à Neuilly ou Levallois depuis Courbevoie ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
    ],
  },

  palaiseau: {
    landmarks: ["École polytechnique", "Télécom Paris", "Institut d'optique", "Plateau de Saclay", "RER B Palaiseau", "A10"],
    intro: "Palaiseau est une ville universitaire et scientifique du sud de l'Île-de-France. L'École polytechnique, Télécom Paris et l'Institut d'optique sont sur le plateau de Saclay, tandis que le centre-ville, plus bas, est desservi par le RER B.",
    logisticsContext: "Le plateau et la ville basse sont séparés par un dénivelé. Les campus sont étendus, avec plusieurs portes et un contrôle d'accès. Le laboratoire et le bâtiment suffisent à orienter le coursier dès l'entrée.",
    keyClients: ["Écoles et campus du plateau", "Laboratoires de recherche", "Entreprises technologiques", "Cabinets et commerces du centre"],
    localGuide: {
      title: "Palaiseau : les campus du plateau de Saclay",
      paragraphs: [
        "Les campus ne sont pas des adresses de rue : ce sont des ensembles de bâtiments, avec des guérites, des badges et des laboratoires numérotés. Un colis adressé « à l'école » sans laboratoire ni bâtiment peut errer. Donnez le laboratoire, le bâtiment et un contact.",
        "Les laboratoires reçoivent du matériel scientifique, des composants, des échantillons. Pour une pièce fragile ou sensible, précisez les dimensions, le poids et la fragilité : on vérifie que le top-case de 18 kg convient.",
      ],
    },
    faq: [
      { q: "Livrez-vous sur les campus de Palaiseau ?", a: "Oui, avec le laboratoire, le bâtiment et un contact. Les accès sont contrôlés." },
      { q: "Transportez-vous du matériel scientifique ?", a: "Oui pour des pièces légères et protégées, jusqu'à 18 kg. Au-delà, appelez-nous." },
      { q: "Livrez-vous à Massy ou Orsay depuis Palaiseau ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
    ],
  },

  guyancourt: {
    landmarks: ["Technocentre", "Saint-Quentin-en-Yvelines", "Université de Versailles Saint-Quentin", "Étang de Saint-Quentin", "A12", "Montigny-le-Bretonneux (limite)"],
    intro: "Guyancourt fait partie de la ville nouvelle de Saint-Quentin-en-Yvelines. La commune accueille un grand centre d'ingénierie automobile, un campus universitaire et de vastes zones de bureaux, autour de voies rapides et de ronds-points.",
    logisticsContext: "Dans une ville nouvelle, les adresses se ressemblent. Les sites d'ingénierie sont fermés, avec accueil et badge : le coursier doit être annoncé avec le bâtiment, le service et un contact.",
    keyClients: ["Centres d'ingénierie", "Université de Versailles Saint-Quentin", "Entreprises tertiaires", "Sous-traitants"],
    localGuide: {
      title: "Guyancourt : ingénierie et ville nouvelle",
      paragraphs: [
        "Les sites d'ingénierie sont de vastes campus avec plusieurs bâtiments. Donnez le bâtiment, le plateau et un contact direct : sans cela, le coursier reste bloqué à l'accueil.",
        "Les équipes et leurs sous-traitants s'échangent des pièces, des prototypes, des disques durs. Précisez le poids, la fragilité et le niveau de confidentialité : la remise se fait en main propre, avec le nom de la personne et l'heure.",
      ],
    },
    faq: [
      { q: "Livrez-vous sur un site d'ingénierie à accès contrôlé ?", a: "Oui. Donnez le bâtiment, le service et un contact pour que le coursier soit annoncé." },
      { q: "Pouvez-vous transporter des prototypes légers ?", a: "Oui, jusqu'à 18 kg. Précisez la fragilité à la commande." },
      { q: "Livrez-vous à Montigny-le-Bretonneux ou Voisins depuis Guyancourt ?", a: "Oui, ce sont des communes voisines de la même ville nouvelle : les courses sont courtes." },
    ],
  },

  sarcelles: {
    landmarks: ["Gare de Sarcelles-Saint-Brice", "RER D", "Sarcelles Village", "Grands ensembles", "A1", "Garges-lès-Gonesse (limite)"],
    intro: "Sarcelles, dans le Val-d'Oise, est connue pour ses grands ensembles bâtis dans les années 1950 et 1960. Elle est desservie par le RER D, qui rejoint Paris Gare du Nord, et bordée par l'A1.",
    logisticsContext: "Dans les grands ensembles, une adresse de rue ne suffit pas toujours : bâtiment, cage et étage sont nécessaires. Les trois informations évitent au coursier de chercher la bonne entrée.",
    keyClients: ["Commerces du centre", "PME de services", "Professions libérales", "Cabinets médicaux"],
    localGuide: {
      title: "Sarcelles : les grands ensembles, bâtiment par bâtiment",
      paragraphs: [
        "À Sarcelles, plusieurs bâtiments peuvent porter le même numéro de voie, et les cages d'escalier sont numérotées. Donnez le numéro du bâtiment, de la cage, l'étage et un contact joignable.",
        "Les commerces et petites entreprises du centre envoient des plis, des commandes et des documents, vers Paris comme vers le Val-d'Oise. Pour des flux réguliers, une tournée à créneaux fixes est possible avec un compte entreprise.",
      ],
    },
    faq: [
      { q: "Livrez-vous dans les grands ensembles de Sarcelles ?", a: "Oui. Donnez le bâtiment, la cage, l'étage et un contact." },
      { q: "Pouvez-vous organiser des tournées régulières ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Livrez-vous à Garges-lès-Gonesse ou Villiers-le-Bel depuis Sarcelles ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
    ],
  },

  chelles: {
    landmarks: ["Abbaye de Chelles", "Marne", "Gare de Chelles-Gournay", "RER E", "Centre-ville", "Vaires-sur-Marne (limite)"],
    intro: "Chelles est une grande commune de l'est francilien, sur la Marne, desservie par le RER E. Elle garde l'histoire de son abbaye et jouxte Vaires-sur-Marne. Cabinets, artisans et PME y envoient surtout des plis et des colis légers.",
    logisticsContext: "La ville s'étale sur plusieurs kilomètres le long de la Marne, du centre historique à Gournay. Le RER E rejoint Paris vite, mais par la route le trajet est long. L'adresse exacte permet de donner un délai précis.",
    keyClients: ["Cabinets libéraux", "PME de services", "Artisans", "Commerces du centre"],
    localGuide: {
      title: "Chelles : une grande commune étalée le long de la Marne",
      paragraphs: [
        "Une adresse mal située à Chelles peut rallonger un trajet d'un quart d'heure. Donnez le quartier (centre, Gournay), la rue, le numéro et un contact joignable à l'arrivée.",
        "Les artisans et petites entreprises envoient des plis et des colis légers vers Paris et la Seine-et-Marne. Pour des échanges réguliers, un compte entreprise permet des passages sur créneaux fixes.",
      ],
    },
    faq: [
      { q: "Desservez-vous tous les quartiers de Chelles ?", a: "Oui, dont Gournay. Donnez le quartier et la rue pour un délai fiable." },
      { q: "Livrez-vous à Vaires-sur-Marne ou Brou-sur-Chantereine depuis Chelles ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
    ],
  },

  "pontault-combault": {
    landmarks: ["RER E Pontault-Combault", "Francilienne (N104)", "A4 (proche)", "Roissy-en-Brie (limite)", "Zones d'activité", "Centre-ville"],
    intro: "Pontault-Combault est une grande commune de Seine-et-Marne, desservie par le RER E. Elle mêle quartiers résidentiels et zones d'activité le long de la Francilienne, qui la relie aux autoroutes.",
    logisticsContext: "Le centre est à l'écart, côté RER, et les zones d'activité de l'autre côté de la Francilienne. Pour une adresse en zone d'activité : la rue, le bâtiment et un contact au quai.",
    keyClients: ["Entreprises des zones d'activité", "PME logistiques", "Entreprises industrielles", "Commerces du centre"],
    localGuide: {
      title: "Pontault-Combault : zones d'activité le long de la Francilienne",
      paragraphs: [
        "Les zones d'activité regroupent entrepôts, PME et services aux entreprises. Les horaires de réception y sont stricts : l'heure limite fixe le départ du coursier. Donnez le nom de la société, le bâtiment et le quai.",
        "Ces entreprises envoient surtout des documents de livraison, des pièces et des échantillons. Pour des échanges réguliers avec Paris, une tournée à créneaux fixes est plus simple que des courses ponctuelles.",
      ],
    },
    faq: [
      { q: "Livrez-vous dans les zones d'activité de Pontault-Combault ?", a: "Oui, avec le nom de la société, le bâtiment et un contact au quai." },
      { q: "Peut-on prévoir une tournée régulière ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Livrez-vous à Roissy-en-Brie ou Lognes depuis Pontault-Combault ?", a: "Oui, ce sont des communes voisines : les courses sont courtes." },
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

  nanterre: {
    cases: [
      { title: "Un acte à déposer avant l'heure limite", body: "Un cabinet doit déposer des pièces au tribunal judiciaire avant la fermeture du greffe. Le coursier part avec l'heure limite en tête et rapporte un justificatif horodaté." },
      { title: "Du matériel pour un événement", body: "Un organisateur attend un colis léger avant un concert à l'Arena. Le coursier choisit l'itinéraire en tenant compte de la circulation autour de la salle." },
      { title: "Un document pour l'université", body: "Un document est destiné à un service du campus. Le coursier le remet au bon bâtiment, contre signature." },
    ],
    tips: [
      "Pour le tribunal : le service et l'heure limite de dépôt.",
      "Sur le campus : le bâtiment, le service et un contact.",
      "Les soirs d'événement à l'Arena : prévenez-nous.",
    ],
    faq: [
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  courbevoie: {
    cases: [
      { title: "Un pli pour un étage de tour", body: "Un pli doit arriver au 30e étage d'une tour. Le coursier est annoncé à l'accueil avec le nom du destinataire et monte avec lui." },
      { title: "Un contrat entre Courbevoie et Paris 17e", body: "Un contrat doit être signé dans l'heure. La course est courte et la remise se fait en main propre." },
      { title: "Un colis pour un cabinet de Charras", body: "Un cabinet attend un dossier d'un confrère de La Défense. Un seul coursier prend et remet." },
    ],
    tips: [
      "Pour une tour : le nom du destinataire, l'étage et un contact direct.",
      "Prévenez l'accueil de la venue du coursier.",
      "Pour un envoi volumineux : le poids et les dimensions.",
    ],
    faq: [
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  palaiseau: {
    cases: [
      { title: "Un composant pour un laboratoire", body: "Un laboratoire attend un composant d'un fournisseur parisien. Le coursier le remet au bon bâtiment, à la personne désignée." },
      { title: "Un échantillon pour un institut", body: "Un échantillon doit arriver avant la fin de la journée. Le coursier le prend dans un contenant adapté et le remet en main propre." },
      { title: "Un document pour un service de l'école", body: "Un document est destiné à un service d'un campus. Le destinataire est prévenu, le coursier est attendu à la guérite." },
    ],
    tips: [
      "Le laboratoire, le bâtiment et un contact joignable.",
      "Pour une pièce fragile : le poids et les dimensions.",
      "Prévenez le destinataire : les accès sont contrôlés.",
    ],
    faq: [
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  guyancourt: {
    cases: [
      { title: "Un prototype léger", body: "Une équipe attend un prototype d'un sous-traitant parisien. Le coursier le remet au bon plateau, en main propre." },
      { title: "Un disque dur confidentiel", body: "Un disque dur doit changer de site. La remise se fait contre signature, avec le nom de la personne et l'heure." },
      { title: "Un document pour le campus", body: "Un document est destiné à un service de l'université. Le coursier est attendu à l'accueil." },
    ],
    tips: [
      "Le bâtiment, le plateau et un contact direct.",
      "Précisez le poids, la fragilité et la confidentialité.",
      "Prévenez l'accueil de la venue du coursier.",
    ],
    faq: [
      { q: "Peut-on prévoir un passage régulier ?", a: "Oui, avec un compte entreprise, sur créneaux fixes." },
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
    ],
  },
  sarcelles: {
    cases: [
      { title: "Un colis dans un grand ensemble", body: "Un commerçant livre un client dont l'adresse est un bâtiment numéroté. Avec la cage et l'étage, le coursier trouve la bonne entrée du premier coup." },
      { title: "Un pli pour un cabinet", body: "Un cabinet du centre envoie un document à un confrère de Paris. La remise est tracée." },
      { title: "Une commande du centre", body: "Une petite entreprise expédie une commande à un client de Garges-lès-Gonesse. La course est courte." },
    ],
    tips: [
      "Le numéro du bâtiment, de la cage et l'étage.",
      "Un contact joignable à l'arrivée.",
      "Pour Garges-lès-Gonesse, les courses sont brèves.",
    ],
    faq: [
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
      { q: "Livrez-vous le samedi ?", a: "Oui, les courses sont assurées 7j/7." },
    ],
  },
  chelles: {
    cases: [
      { title: "Un pli pour Paris", body: "Un cabinet de Chelles envoie un pli à un confrère parisien. Le coursier le prend à l'adresse indiquée et le remet en main propre." },
      { title: "Un colis d'artisan", body: "Un artisan envoie une pièce à un client de Seine-et-Marne. Le coursier prend et remet, sans arrêt intermédiaire." },
      { title: "Un document pour Gournay", body: "Un document doit arriver à Gournay avant la fin de la journée. L'adresse exacte permet de confirmer l'heure." },
    ],
    tips: [
      "Le quartier, la rue et le numéro : la ville est étendue.",
      "Un contact joignable à l'arrivée.",
      "Pour des échanges réguliers : un compte entreprise.",
    ],
    faq: [
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
      { q: "Livrez-vous le samedi ?", a: "Oui, les courses sont assurées 7j/7." },
    ],
  },
  "pontault-combault": {
    cases: [
      { title: "Des documents de livraison", body: "Une PME de la zone d'activité envoie des documents de livraison à un client de Paris. Le coursier les prend au quai et les remet en main propre." },
      { title: "Une pièce urgente", body: "Une entreprise attend une pièce d'un fournisseur parisien avant la fin du créneau de réception. Le coursier part avec l'heure limite en tête." },
      { title: "Un échantillon", body: "Un échantillon doit être remis à un laboratoire. La course est dédiée, sans regroupement." },
    ],
    tips: [
      "Le nom de la société, le bâtiment et le quai.",
      "L'heure limite de réception : elle fixe le départ.",
      "Pour des échanges réguliers : une tournée à créneaux fixes.",
    ],
    faq: [
      { q: "Quelle preuve de livraison recevons-nous ?", a: "Le nom de la personne qui a réceptionné, la date, l'heure et le lieu de remise." },
      { q: "Livrez-vous le samedi ?", a: "Oui, les courses sont assurées 7j/7." },
    ],
  },
};
