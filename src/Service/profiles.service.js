const profileRepository = require("../Repositories/profile.repository");

/**
 * Service pour la gestion des profils (Logique métier uniquement).
 */
const getProfileByUserId = async (userId) => {
  return await profileRepository.findByUserId(userId);
};

const createInitialProfile = async (userId, data = {}) => {
  return await profileRepository.create(userId, data);
};

const updateProfile = async (userId, data) => {
  return await profileRepository.update(userId, data);
};

module.exports = {
  getProfileByUserId,
  createInitialProfile,
  updateProfile
};
