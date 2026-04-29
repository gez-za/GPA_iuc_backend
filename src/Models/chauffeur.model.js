/**
 * Modèle Chauffeur
 */

const ChauffeurStatus = Object.freeze({
    DISPONIBLE: 'DISPONIBLE',
    EN_MISSION: 'EN_MISSION',
    CONGE: 'CONGE',
    SUSPENDU: 'SUSPENDU'
});

module.exports = {
    ChauffeurStatus
};
