/**
 * lib/zones/plan.ts
 * Plan SEO des pages de ville listées dans le brief de correction (novembre 2026) :
 * les 20 arrondissements et Villejuif. Chaque page vise une seule requête
 * (« coursier Paris Ne », « coursier Villejuif ») et compte exactement quatre H2.
 * Les autres communes gardent le gabarit d'origine.
 */
import type { Zone } from "./types";

export type ZonePlan = {
  kind: "arrondissement" | "commune";
  title: string;
  description: string;
  h1: string;
  h2: [string, string, string, string];
};

/**
 * Meta descriptions propres à un arrondissement : chacune cite des lieux de
 * l'arrondissement (plan SEO, fiche 4.14). Les arrondissements absents gardent
 * la description générique ci-dessous, en attendant leur tour (3 pages par semaine).
 */
const ARRONDISSEMENT_DESCRIPTIONS: Record<string, string> = {
  "paris-17e":
    "Coursier Paris 17e : dépôts au Tribunal de Paris (Batignolles), plis vers Wagram et les Ternes. Course dédiée, suivi de la prise en charge à la remise.",
  "paris-8e":
    "Coursier Paris 8e : plis vers Haussmann et le Triangle d'Or, livraisons aux Champs-Élysées et à Saint-Lazare. Course dédiée, suivi jusqu'à la remise.",
  "paris-15e":
    "Coursier Paris 15e : prélèvements vers l'HEGP et Necker, matériel pour la Porte de Versailles, plis à Beaugrenelle. Course dédiée, suivi jusqu'à la remise.",
  "paris-12e":
    "Bercy, Gare de Lyon, Reuilly : un coursier dédié par envoi, aucun regroupement, suivi en direct. Tarif Paris dès 28 € TTC, 7j/7.",
  "paris-18e":
    "Montmartre, Clignancourt, La Chapelle : un coursier unique par envoi, remise tracée. Enlèvement sous 45 min, tarif Paris dès 28 € TTC.",
};

/** Titres propres à un arrondissement (plan SEO, novembre 2026). Les autres gardent le titre générique. */
const ARRONDISSEMENT_TITLES: Record<string, string> = {
  "paris-12e": "Coursier Paris 12e : enlèvement sous 45 min, 7j/7",
  "paris-18e": "Coursier Paris 18e : enlèvement sous 45 min, 7j/7",
};

/** Communes de grande couronne réécrites (décembre 2026) : un titre et une description propres à chacune. */
const COMMUNE_PLANS: Record<string, { title: string; description: string }> = {
  "corbeil-essonnes": {
    title: "Coursier Corbeil-Essonnes : course dédiée, hôpital et centre",
    description: "Coursier à Corbeil-Essonnes : prélèvements et dossiers pour le Sud Francilien, plis dans le centre. Une course dédiée, suivi jusqu'à la remise.",
  },
  "juvisy-sur-orge": {
    title: "Coursier Juvisy-sur-Orge : course dédiée autour de la gare",
    description: "Coursier à Juvisy-sur-Orge : plis et colis des deux côtés de la gare, envois vers Orly et Paris. Une course dédiée, suivi jusqu'à la remise.",
  },
  ermont: {
    title: "Coursier Ermont : course dédiée autour de la gare",
    description: "Coursier à Ermont : plis et prélèvements des cabinets, envois vers Eaubonne, Enghien et Paris. Une course dédiée, suivi jusqu'à la remise.",
  },
  "velizy-villacoublay": {
    title: "Coursier Vélizy-Villacoublay : zones d'activité et Vélizy 2",
    description: "Coursier à Vélizy-Villacoublay : pièces pour les zones d'activité, réassorts pour Vélizy 2, sites à accès contrôlé. Une course dédiée.",
  },
  meaux: {
    title: "Coursier Meaux : course dédiée entre Meaux et Paris",
    description: "Coursier à Meaux : prélèvements du centre hospitalier, actes et plis vers Paris, heure d'arrivée confirmée avant le départ. Une course dédiée.",
  },
  "saint-germain-en-laye": {
    title: "Coursier Saint-Germain-en-Laye : plis et courses dédiées",
    description: "Coursier à Saint-Germain-en-Laye : plis confidentiels pour les cabinets et études, envois vers le musée et Paris. Remise en main propre tracée.",
  },
  fontainebleau: {
    title: "Coursier Fontainebleau : course dédiée depuis Paris",
    description: "Coursier à Fontainebleau : documents et pièces pour l'école, les hôtels et le château, depuis Paris. Faisabilité confirmée avant le départ.",
  },
  houilles: {
    title: "Coursier Houilles : course dédiée dans la boucle de la Seine",
    description: "Coursier à Houilles : plis et prélèvements des cabinets, envois vers Sartrouville et Paris. Départ planifié selon les ponts. Une course dédiée.",
  },
  "lagny-sur-marne": {
    title: "Coursier Lagny-sur-Marne : course dédiée, centre ancien",
    description: "Coursier à Lagny-sur-Marne : colis d'artisans et de commerçants, plis des cabinets, envois vers Paris. Remise en main propre, suivi en direct.",
  },
  nanterre: {
    title: "Coursier Nanterre : actes au tribunal et courses dédiées",
    description: "Coursier à Nanterre : dépôts d'actes au tribunal judiciaire, plis pour la préfecture, envois vers l'université et La Défense. Une course dédiée.",
  },
  courbevoie: {
    title: "Coursier Courbevoie : remises en tour à La Défense",
    description: "Coursier à Courbevoie : plis remis à l'accueil des tours de La Défense, courses courtes vers Neuilly et Paris 17e. Une course dédiée, suivi en direct.",
  },
  palaiseau: {
    title: "Coursier Palaiseau : campus du plateau de Saclay",
    description: "Coursier à Palaiseau : pièces et échantillons pour les laboratoires du plateau de Saclay, documents pour les écoles. Une course dédiée, remise tracée.",
  },
  guyancourt: {
    title: "Coursier Guyancourt : sites d'ingénierie et campus",
    description: "Coursier à Guyancourt : pièces, prototypes légers et documents pour les sites d'ingénierie et le campus. Coursier annoncé, remise en main propre.",
  },
  sarcelles: {
    title: "Coursier Sarcelles : course dédiée, bâtiment par bâtiment",
    description: "Coursier à Sarcelles : livraisons dans les grands ensembles (bâtiment, cage, étage), plis des cabinets, envois vers Paris. Une course dédiée.",
  },
  chelles: {
    title: "Coursier Chelles : course dédiée, de Gournay au centre",
    description: "Coursier à Chelles : plis de cabinets, colis d'artisans, envois vers Paris et la Seine-et-Marne. Une course dédiée, remise tracée jusqu'au bout.",
  },
  "pontault-combault": {
    title: "Coursier Pontault-Combault : zones d'activité, course dédiée",
    description: "Coursier à Pontault-Combault : documents de livraison, pièces et échantillons pour les zones d'activité de la Francilienne. Une course dédiée.",
  },
};

export function getZonePlan(zone: Zone): ZonePlan | undefined {
  if (zone.category === "paris" && zone.slug.startsWith("paris-")) {
    const ne = zone.name.replace("Paris ", ""); // « 1er », « 2e »… « 20e »
    return {
      kind: "arrondissement",
      title: ARRONDISSEMENT_TITLES[zone.slug] ?? `Coursier Paris ${ne} : course dédiée en 45 min`,
      description:
        ARRONDISSEMENT_DESCRIPTIONS[zone.slug] ??
        `Coursier à Paris ${ne} : une course dédiée par envoi, prise en charge en moins de 45 minutes, tarif affiché à la commande et suivi en direct jusqu'à la remise.`,
      h1: `Coursier Paris ${ne} : une course dédiée dans l'arrondissement`,
      h2: [
        `Les rues et quartiers du ${ne} arrondissement`,
        `Ce que nous transportons dans le ${ne}`,
        "Organiser une course dans l'arrondissement",
        `Le ${ne} et le reste de Paris`,
      ],
    };
  }
  if (zone.slug === "villejuif") {
    return {
      kind: "commune",
      title: "Coursier Villejuif : courses dédiées pour vos envois",
      description:
        "Coursier à Villejuif pour vos envois professionnels : une course dédiée vers Paris et le reste de l'Île-de-France, avec un interlocuteur unique.",
      h1: "Coursier Villejuif : une course dédiée pour vos envois",
      h2: [
        "Les quartiers de Villejuif desservis",
        "Courses depuis et vers Villejuif",
        "Ce que nous transportons",
        "Organiser une course à Villejuif",
      ],
    };
  }
  if (zone.slug === "charenton-le-pont") {
    return {
      kind: "commune",
      title: "Coursier Charenton-le-Pont : course dédiée sous 45 min",
      description:
        "Livraison de courses, colis et plis depuis et vers Charenton-le-Pont : un coursier dédié, aucun regroupement, enlèvement sous 45 min. Suivi en direct, 7j/7.",
      h1: "Coursier Charenton-le-Pont : une course dédiée pour vos envois",
      h2: [
        "Les quartiers de Charenton-le-Pont desservis",
        "Courses depuis et vers Charenton-le-Pont",
        "Ce que nous transportons",
        "Organiser une course à Charenton-le-Pont",
      ],
    };
  }
  const commune = COMMUNE_PLANS[zone.slug];
  if (commune) {
    return {
      kind: "commune",
      title: commune.title,
      description: commune.description,
      h1: `Coursier ${zone.name} : une course dédiée pour vos envois`,
      h2: [
        `Les quartiers de ${zone.name} desservis`,
        `Courses depuis et vers ${zone.name}`,
        "Ce que nous transportons",
        `Organiser une course à ${zone.name}`,
      ],
    };
  }
  return undefined;
}

/** Ces pages ne parlent pas de prix : les questions et réponses chiffrées vont sur /tarifs. */
export const mentionsPrice = (text: string) => /prix|tarif|co[uû]t|€/i.test(text);
