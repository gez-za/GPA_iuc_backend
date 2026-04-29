const { query } = require("../Config/database");

/**
 * Repository pour la gestion des profils (Accès DB uniquement).
 */
class ProfileRepository {
  async findByUserId(userId) {
    const sql = `
      SELECT id, nom, prenom, telephone, adresse, photo_url, created_at, updated_at
      FROM profiles
      WHERE user_id = $1::uuid
    `;
    const { rows } = await query(sql, [userId]);
    return rows[0] || null;
  }

  async create(userId, data, client = null) {
    const sql = `
      INSERT INTO profiles (user_id, nom, prenom, telephone, adresse, photo_url)
      VALUES ($1::uuid, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      userId, 
      data.nom || null, 
      data.prenom || null, 
      data.telephone || null, 
      data.adresse || null, 
      data.photo_url || null
    ];
    
    // Support pour les transactions
    const db = client || { query };
    const { rows } = await db.query(sql, values);
    return rows[0];
  }

  async update(userId, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = ['nom', 'prenom', 'telephone', 'adresse', 'photo_url'];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findByUserId(userId);

    const sql = `UPDATE profiles SET ${fields.join(', ')}, updated_at = NOW() WHERE user_id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, userId]);
    return rows[0];
  }
}

module.exports = new ProfileRepository();
