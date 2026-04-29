const { query } = require("../Config/database");

/**
 * Repository pour la gestion de l'entité User (Accès DB uniquement).
 */
class UserRepository {
  async findById(uuid) {
    const sql = `SELECT uuid, email, role, is_active AS "isActive", created_at, updated_at FROM users WHERE uuid = $1::uuid`;
    const { rows } = await query(sql, [uuid]);
    return rows[0];
  }

  async findByEmail(email) {
    const sql = `SELECT uuid, email, role, is_active AS "isActive", password_hash FROM users WHERE email = $1`;
    const { rows } = await query(sql, [email.toLowerCase().trim()]);
    return rows[0];
  }

  async create(data, client = null) {
    const { uuid, email, password_hash, role } = data;
    const sql = `
      INSERT INTO users (uuid, email, password_hash, role, is_active)
      VALUES ($1::uuid, $2, $3, $4, $5)
      RETURNING uuid, email, role, is_active AS "isActive", created_at, updated_at
    `;
    const values = [uuid, email.toLowerCase().trim(), password_hash, role || 'CHAUFFEUR', true];
    
    const db = client || { query };
    const { rows } = await db.query(sql, values);
    return rows[0];
  }

  async update(uuid, data) {
    const fields = [];
    const values = [];
    let idx = 1;

    const allowed = ['role', 'isActive'];
    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        const dbKey = key === 'isActive' ? 'is_active' : key;
        fields.push(`${dbKey} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(uuid);

    const sql = `UPDATE users SET ${fields.join(', ')}, updated_at = NOW() WHERE uuid = $${idx}::uuid RETURNING uuid, email, role, is_active AS "isActive"`;
    const { rows } = await query(sql, [...values, uuid]);
    return rows[0];
  }
}

module.exports = new UserRepository();
