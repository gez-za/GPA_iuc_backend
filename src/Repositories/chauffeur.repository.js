const { query } = require("../Config/database");
const { randomUUID } = require("crypto");

class ChauffeurRepository {
  async findByUserId(userId) {
    const sql = `SELECT * FROM chauffeurs WHERE user_id = $1::uuid`;
    const { rows } = await query(sql, [userId]);
    return rows[0] || null;
  }

  async upsert(userId, data) {
    const existing = await this.findByUserId(userId);
    
    if (existing) {
      const fields = [];
      const values = [];
      let idx = 1;
      const allowedFields = ['numero_permis', 'categorie_permis', 'date_expiration_permis', 'km_cumule', 'statut'];
      
      for (const key of allowedFields) {
        if (data[key] !== undefined) {
          fields.push(`${key} = $${idx++}`);
          values.push(data[key]);
        }
      }
      
      if (fields.length === 0) return existing;
      
      const sql = `
        UPDATE chauffeurs 
        SET ${fields.join(', ')}, updated_at = NOW() 
        WHERE user_id = $${idx}::uuid
        RETURNING *
      `;
      const { rows } = await query(sql, [...values, userId]);
      return rows[0];
    } else {
      const sql = `
        INSERT INTO chauffeurs (id, user_id, numero_permis, categorie_permis, date_expiration_permis, km_cumule, statut)
        VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7)
        RETURNING *
      `;
      const values = [
        randomUUID(),
        userId,
        data.numero_permis || null,
        data.categorie_permis || null,
        data.date_expiration_permis || null,
        data.km_cumule || 0,
        data.statut || 'DISPONIBLE'
      ];
      const { rows } = await query(sql, values);
      return rows[0];
    }
  }
}

module.exports = new ChauffeurRepository();
