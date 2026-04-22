/**
 * Rôles disponibles dans le système fleet_iuc.
 * Synchronisé avec les valeurs ENUM de la base de données.
 */
const USER_ROLES = Object.freeze({
  ADMIN: "ADMIN",
  CHAUFFEUR: "CHAUFFEUR",
  TECHNICIEN: "TECHNICIEN",
  DIRECTEUR: "DIRECTEUR",
  CHEF_ATELIER: "CHEF_ATELIER",
});

/**
 * Rôle par défaut attribué à tout nouvel utilisateur.
 */
const DEFAULT_ROLE = USER_ROLES.CHAUFFEUR;

module.exports = { USER_ROLES, DEFAULT_ROLE };
