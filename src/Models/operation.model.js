/**
 * Modèle Opérations - OT et Carburant
 */

const OTStatus = Object.freeze({
    OUVERT: 'OUVERT',
    EN_COURS: 'EN_COURS',
    SUSPENDU: 'SUSPENDU',
    CLOTURE: 'CLOTURE'
});

const CarburantStatus = Object.freeze({
    CREEE: 'CREEE',
    EN_ATTENTE_CHEF_ATELIER: 'EN_ATTENTE_CHEF_ATELIER',
    EN_ATTENTE_DIRECTEUR: 'EN_ATTENTE_DIRECTEUR',
    APPROUVEE: 'APPROUVEE',
    BON_EMIS: 'BON_EMIS',
    BON_REMIS: 'BON_REMIS',
    RAVITAILLEMENT_CONFIRME: 'RAVITAILLEMENT_CONFIRME',
    CLOTUREE: 'CLOTUREE',
    REJETEE: 'REJETEE',
    ANNULEE: 'ANNULEE'
});

module.exports = {
    OTStatus,
    CarburantStatus
};
