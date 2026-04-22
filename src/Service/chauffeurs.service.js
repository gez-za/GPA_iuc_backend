const { query } = require("../Config/database");
const { randomUUID } = require("crypto");

const getChauffeurByUserId = async (userId) => {
  const sql = `SELECT * FROM chauffeurs WHERE user_id = $1::uuid`;
  const { rows } = await query(sql, [userId]);
  return rows[0] || null;
};

const upsertChauffeur = async (userId, data) => {
  const existing = await getChauffeurByUserId(userId);
  
  if (existing) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowedFields = ['numero_permis', 'categorie_permis', 'date_expiration_permis', 'km_cumule'];
    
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
      UPDATE chauffeurs 
      SET ${fields.join(', ')}, updated_at = NOW() 
      WHERE user_id = $${idx}::uuid
      RETURNING *
    `;
    const { rows } = await query(sql, values);
    return rows[0];
  } else {
    const sql = `
      INSERT INTO chauffeurs (id, user_id, numero_permis, categorie_permis, date_expiration_permis, km_cumule)
      VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      randomUUID(),
      userId,
      data.numero_permis || null,
      data.categorie_permis || null,
      data.date_expiration_permis || null,
      data.km_cumule || 0
    ];
    const { rows } = await query(sql, values);
    return rows[0];
  }
};

module.exports = { getChauffeurByUserId, upsertChauffeur };
