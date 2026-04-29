/**
 * Modèle Véhicule - Catégories et Statuts
 */

const VehicleCategories = Object.freeze({
    SCOLAIRE: 'SCOLAIRE',
    SERVICE: 'SERVICE',
    MISSION: 'MISSION',
    UTILITAIRE: 'UTILITAIRE'
});

const VehicleStatus = Object.freeze({
    DISPONIBLE: 'DISPONIBLE',
    EN_MISSION: 'EN_MISSION',
    EN_PANNE: 'EN_PANNE',
    EN_ATELIER: 'EN_ATELIER',
    HORS_SERVICE: 'HORS_SERVICE'
});

module.exports = {
    VehicleCategories,
    VehicleStatus
};
