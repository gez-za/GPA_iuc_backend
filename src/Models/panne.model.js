/**
 * Modèle Panne - Criticité et Statuts
 */

const PanneCriticite = Object.freeze({
    MINEURE: 'MINEURE',
    MAJEURE: 'MAJEURE',
    BLOQUANTE: 'BLOQUANTE'
});

const PanneStatus = Object.freeze({
    DECLAREE: 'DECLAREE',
    VALIDEE: 'VALIDEE',
    EN_DIAGNOSTIC: 'EN_DIAGNOSTIC',
    EN_REPARATION: 'EN_REPARATION',
    CLOTUREE: 'CLOTUREE'
});

module.exports = {
    PanneCriticite,
    PanneStatus
};
