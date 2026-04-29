const technicienRepository = require("../Repositories/technicien.repository");

const getTechnicienByUserId = async (userId) => {
  return await technicienRepository.findByUserId(userId);
};

const upsertTechnicien = async (userId, data) => {
  return await technicienRepository.upsert(userId, data);
};

module.exports = { getTechnicienByUserId, upsertTechnicien };
