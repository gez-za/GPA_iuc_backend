const userRepository = require("../Repositories/user.repository");

/**
 * Service pour la gestion des utilisateurs (Logique métier uniquement).
 */
const createUser = async (data) => {
  return await userRepository.create(data);
};

const getUserByUid = async (uuid) => {
  return await userRepository.findById(uuid);
};

const getUserByEmail = async (email) => {
  return await userRepository.findByEmail(email);
};

const updateUser = async (uuid, data) => {
  return await userRepository.update(uuid, data);
};

module.exports = {
  createUser,
  getUserByUid,
  getUserByEmail,
  updateUser,
};
