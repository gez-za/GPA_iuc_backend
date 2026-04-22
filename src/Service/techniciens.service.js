const { query } = require("../Config/database");
const { randomUUID } = require("crypto");

/**
 * Récupère les infos d'un technicien par l'ID de l'utilisateur.
 */
const getTechnicienByUserId = async (userId) => {
  const sql = `SELECT * FROM techniciens WHERE user_id = $1::uuid`;
  const { rows } = await query(sql, [userId]);
  return rows[0] || null;
};

/**
 * Crée ou met à jour les infos d'un technicien.
 */
const upsertTechnicien = async (userId, data) => {
  const existing = await getTechnicienByUserId(userId);
  
  if (existing) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowedFields = ['matricule', 'specialite', 'date_embauche'];
    
    for (const key of allowedFields) {
      if (data[key] !== undefined) {
        fields.push(`${key} = $${idx}`);
        values.push(data[key]);
        idx++;
      }
    }
    
    if (fields.length === 0) return existing;
    
    values.push(userId);
    const sql = `
      UPDATE techniciens 
      SET ${fields.join(', ')}, updated_at = NOW() 
      WHERE user_id = $${idx}::uuid
      RETURNING *
    `;
    const { rows } = await query(sql, values);
    return rows[0];
  } else {
    const sql = `
      INSERT INTO techniciens (id, user_id, matricule, specialite, date_embauche)
      VALUES ($1::uuid, $2::uuid, $3, $4, $5)
      RETURNING *
    `;
    const values = [
      randomUUID(),
      userId,
      data.matricule || null,
      data.specialite || null,
      data.date_embauche || null
    ];
    const { rows } = await query(sql, values);
    return rows[0];
  }
};

module.exports = {
  getTechnicienByUserId,
  upsertTechnicien
};
