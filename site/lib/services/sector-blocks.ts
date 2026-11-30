/**
 * lib/services/sector-blocks.ts
 * Blocs « métier » (un par secteur) insérés dans des pages service existantes.
 * Aucune page créée : chaque bloc s'affiche sous son propre H2, par slug de page.
 * Chiffres : uniquement ceux de la grille et des garanties du site.
 */
export type SectorBlock = {
  h2: string;
  title: string;
  lead: string;
  bullets: string[];
  comparison: string;
  question: string;
  answer: string;
  cta: string;
  proof: string;
};

export const SECTOR_BLOCKS: Record<string, SectorBlock> = {
  "tournees-regulieres": {
    h2: "Tournées régulières pour cabinets comptables",
    title: "Liasse en retard : l’échéance ne se décale pas",
    lead: "Liasses, bulletins de paie et contrats à signer circulent entre cabinet, client et siège sur des échéances fiscales et sociales fixes. Le transport documents comptables se règle à l’heure, pas à la semaine.",
    bullets: [
      "Heure limite de remise fixée avant la course",
      "Adresses récurrentes du cabinet, du client et du siège",
      "Preuve de remise archivée au dossier client",
    ],
    comparison: "Une course dédiée à 28 € TTC à Paris coûte moins cher qu’un contrat signé hors délai : un coursier dossier, un pli, un seul trajet, aucun regroupement.",
    question: "Un coursier est-il trop cher pour des documents que vous envoyez par mail ?",
    answer: "Le mail ne se signe pas en main propre. Ici, la remise est horodatée et nominative, la preuve archivée 12 mois, la facturation à 30 jours avec un compte entreprise.",
    cta: "Une tournée à organiser ?",
    proof: "nombre de courses mensuelles, heure limite de remise, adresses récurrentes.",
  },
  "coursier-express-paris": {
    h2: "Documents bancaires et contractuels en course express",
    title: "Pièce d’identité en transit : la remise doit se prouver",
    lead: "Contrats, dossiers de souscription, pièces d’identité et remises de chèques passent entre agences, sièges et clients. Le transport de documents confidentiels exige un destinataire nommé, pas un dépôt dans une boîte.",
    bullets: [
      "Destinataire désigné avant l’enlèvement",
      "Remise en main propre, horodatée et nominative",
      "Marchandise assurée du départ à la remise",
    ],
    comparison: "Une course dédiée à 42 € TTC en Urgent à Paris coûte moins cher qu’un dossier de souscription égaré : un coursier banque, un envoi, aucun dépôt intermédiaire.",
    question: "Vous hésitez à confier des documents sensibles à un prestataire extérieur ?",
    answer: "Chaque course est suivie en direct, la remise horodatée et nominative, la preuve archivée 12 mois. Nous confirmons la faisabilité avant d’engager, plutôt que d’accepter puis d’échouer.",
    cta: "Un envoi sensible à planifier ? Appelez le",
    proof: "nature des pièces, niveau de confidentialité, destinataire désigné, volume hebdomadaire, mode de facturation.",
  },
  "coursier-moto-paris": {
    h2: "Pièces techniques et pièces de rechange en deux-roues",
    title: "Machine à l’arrêt : chaque heure d’attente se paie",
    lead: "Une pièce technique immobilise une ligne de production tant qu’elle n’est pas livrée. La livraison pièce de rechange se joue entre le stock du fournisseur et le site arrêté.",
    bullets: [
      "Poids et dimensions de la pièce connus",
      "Gabarit important signalé avant la commande",
      "Site de remise et délai acceptable précisés",
    ],
    comparison: "Un coursier pièce détachée à 56 € TTC en Super à Paris, remise en 1 h, coûte moins cher qu’une heure d’arrêt de ligne : ces éléments comptent plus que la distance.",
    question: "Une moto peut-elle transporter votre pièce ?",
    answer: "Oui, tant que la pièce reste dans le gabarit d’un deux-roues. Le prix ne change pas avec la nature de l’envoi jusqu’à 18 kg ; tout volume important se signale avant la commande.",
    cta: "Une pièce à acheminer ?",
    proof: "poids et dimensions de la pièce, fréquence des arrêts machine, sites concernés, délai de remise acceptable.",
  },
  "coursier-avocat-notaire": {
    h2: "Dossiers, actes et remises de clés entre agence et étude",
    title: "Jeu de clés en retard : la signature attend",
    lead: "Mandats, diagnostics et dossiers de vente circulent entre agence, notaire, syndic et acquéreur, souvent à heure fixe. Le transport de dossiers et le jeu de clés doivent arriver avec le rendez-vous, pas après.",
    bullets: [
      "Adresses des agences et des destinataires listées",
      "Nombre de remises par semaine estimé",
      "Horodatage de la remise exigé",
    ],
    comparison: "Une course dédiée à 28 € TTC à Paris coûte moins cher qu’un rendez-vous de signature reporté : un coursier remise de clés, un jeu, un seul trajet.",
    question: "Vous gérez vos remises de clés en interne, pourquoi changer ?",
    answer: "Un collaborateur qui se déplace n’est plus à l’agence. La remise confiée à un coursier est horodatée et nominative, avec preuve archivée 12 mois.",
    cta: "Une remise de clés à caler ?",
    proof: "nombre de remises de clés par semaine, adresses des agences, destinataires, besoin d’horodatage.",
  },
  "coursier-laboratoire": {
    h2: "Prélèvements vétérinaires et échantillons entre cliniques",
    title: "Prélèvement à stabilité courte : le délai décide",
    lead: "Prélèvements, médicaments et pièces techniques circulent entre cliniques, laboratoires et sites d’un même groupe. Le transport échantillons se cale sur le délai de stabilité, pas sur la distance.",
    bullets: [
      "Nature des prélèvements précisée à la commande",
      "Délai de stabilité et plage de température indiqués",
      "Tournées souhaitées entre cliniques listées",
    ],
    comparison: "Une course dédiée à 56 € TTC en Super à Paris, remise en 1 h, coûte moins cher qu’un prélèvement à refaire : un coursier vétérinaire, un envoi, aucun regroupement.",
    question: "Vos volumes sont-ils trop faibles pour un compte entreprise ?",
    answer: "Une course se commande seule, payée par carte via Stripe, avec facture pour chaque course. Le compte entreprise ajoute la facturation à 30 jours et un tarif dégressif selon le volume mensuel.",
    cta: "Un prélèvement à acheminer ?",
    proof: "nature des prélèvements, délai de stabilité, plage de température, tournées souhaitées.",
  },
};
