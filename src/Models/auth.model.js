/**
 * Rôles disponibles dans le système AutoPark.
 * ⚠️ SÉCURITÉ : Ces rôles ne sont JAMAIS choisis côté client.
 *               Ils sont uniquement attribués par le backend.
 */
const USER_ROLES = Object.freeze({
  ADMIN: "admin",
  CHAUFFEUR: "chauffeur",
  TECHNICIEN: "technicien",
  DIRECTEUR: "directeur",
  CHEF_CHAUFFEUR: "chef_chauffeur",
  RESPONSABLE_ATELIER: "responsable_atelier",
});

/**
 * Rôle par défaut attribué à tout nouvel utilisateur.
 * Un admin peut ensuite modifier ce rôle via le back-office.
 */
const DEFAULT_ROLE = USER_ROLES.CHAUFFEUR;

module.exports = { USER_ROLES, DEFAULT_ROLE };
