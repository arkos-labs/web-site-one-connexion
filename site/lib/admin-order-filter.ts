/**
 * Commandes visibles côté client : entreprises, et particuliers une fois payés.
 * Une commande particulier dont le paiement n'a pas abouti n'apparaît pas chez le client.
 */
export const CLIENT_VISIBLE_ORDERS =
  "client_type.eq.entreprise,client_type.is.null,billing_status.eq.paye";

/**
 * Commandes visibles côté admin : seulement les commandes validées. Restent cachées les particuliers
 * non payés et les commandes pro parties vers Stripe sans paiement ni prélèvement enregistré
 * (source « attente_validation », voir lib/revenue.ts). Les commandes saisies par l'admin restent visibles.
 */
const VALIDEE = "or(source.is.null,source.neq.attente_validation,payment_mode.not.is.null)";
export const ADMIN_VISIBLE_ORDERS =
  `billing_status.eq.paye,source.eq.admin,and(client_type.eq.entreprise,${VALIDEE}),and(client_type.is.null,${VALIDEE})`;
