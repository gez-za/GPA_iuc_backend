const chauffeurRepository = require("../Repositories/chauffeur.repository");

const getChauffeurByUserId = async (userId) => {
  return await chauffeurRepository.findByUserId(userId);
};

const upsertChauffeur = async (userId, data) => {
  return await chauffeurRepository.upsert(userId, data);
};

module.exports = { getChauffeurByUserId, upsertChauffeur };
