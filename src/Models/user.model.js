/**
 * Modèle User - Constantes et Rôles
 */

const UserRoles = Object.freeze({
    ADMIN: 'ADMIN',
    DIRECTEUR: 'DIRECTEUR',
    CHEF_ATELIER: 'CHEF_ATELIER',
    TECHNICIEN: 'TECHNICIEN',
    CHAUFFEUR: 'CHAUFFEUR',
    CHEF_CHAUFFEUR: 'CHEF_CHAUFFEUR'
});

const DEFAULT_ROLE = UserRoles.CHAUFFEUR;

module.exports = {
    UserRoles,
    DEFAULT_ROLE
};
