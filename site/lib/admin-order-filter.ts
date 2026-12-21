/**
 * Commandes visibles côté client : entreprises, et particuliers une fois payés.
 * Une commande particulier dont le paiement n'a pas abouti n'apparaît pas chez le client.
 */
export const CLIENT_VISIBLE_ORDERS =
  "client_type.eq.entreprise,client_type.is.null,billing_status.eq.paye";

/**
 * Commandes visibles côté admin : toutes, y compris les particuliers (avec ou sans compte)
 * dont le paiement n'est pas encore confirmé, pour pouvoir les voir et les dispatcher.
 * Les pages affichent un badge « Paiement en attente / non réussi ».
 */
export const ADMIN_VISIBLE_ORDERS =
  "client_type.eq.entreprise,client_type.is.null,client_type.eq.particulier,billing_status.eq.paye";
