const { query } = require("../Config/database");
const { randomUUID } = require("crypto");

/**
 * Récupère le profil complet d'un utilisateur via son user_id.
 */
const getProfileByUserId = async (userId) => {
  const sql = `
    SELECT id, nom, prenom, telephone, adresse, photo_url, created_at, updated_at
    FROM profiles
    WHERE user_id = $1::uuid
  `;
  const { rows } = await query(sql, [userId]);
  return rows[0] || null;
};

/**
 * Crée un profil initial pour un nouvel utilisateur.
 */
const createInitialProfile = async (userId, data = {}) => {
  const sql = `
    INSERT INTO profiles (id, user_id, nom, prenom, telephone, adresse, photo_url)
    VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7)
    RETURNING *
  `;
  const values = [
    randomUUID(),
    userId,
    data.nom || null,
    data.prenom || null,
    data.telephone || null,
    data.adresse || null,
    data.photo_url || null
  ];
  const { rows } = await query(sql, values);
  return rows[0];
};

/**
 * Met à jour le profil d'un utilisateur.
 */
const updateProfile = async (userId, data) => {
  const fields = [];
  const values = [];
  let idx = 1;

  const allowedFields = ['nom', 'prenom', 'telephone', 'adresse', 'photo_url'];
  
  for (const key of allowedFields) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${idx}`);
      values.push(data[key]);
      idx++;
    }
  }

  if (fields.length === 0) return getProfileByUserId(userId);

  values.push(userId);
  const sql = `
    UPDATE profiles 
    SET ${fields.join(', ')}, updated_at = NOW() 
    WHERE user_id = $${idx}::uuid
    RETURNING *
  `;

  const { rows } = await query(sql, values);
  return rows[0];
};

module.exports = {
  getProfileByUserId,
  createInitialProfile,
  updateProfile
};
