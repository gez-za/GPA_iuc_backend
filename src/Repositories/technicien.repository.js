const { query } = require("../Config/database");
const { randomUUID } = require("crypto");

class TechnicienRepository {
  async findByUserId(userId) {
    const sql = `SELECT * FROM techniciens WHERE user_id = $1::uuid`;
    const { rows } = await query(sql, [userId]);
    return rows[0] || null;
  }

  async upsert(userId, data) {
    const existing = await this.findByUserId(userId);
    
    if (existing) {
      const fields = [];
      const values = [];
      let idx = 1;
      const allowedFields = ['matricule', 'specialite', 'date_embauche'];
      
      for (const key of allowedFields) {
        if (data[key] !== undefined) {
          fields.push(`${key} = $${idx++}`);
          values.push(data[key]);
        }
      }
      
      if (fields.length === 0) return existing;
      
      const sql = `
        UPDATE techniciens 
        SET ${fields.join(', ')}, updated_at = NOW() 
        WHERE user_id = $${idx}::uuid
        RETURNING *
      `;
      const { rows } = await query(sql, [...values, userId]);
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
  }
}

module.exports = new TechnicienRepository();
