const { query } = require("../Config/database");

class PanneRepository {
  async create(data) {
    const { vehicule_id, declarant_id, description, criticite, gps_latitude, gps_longitude, adresse_approx, photo_url } = data;
    const sql = `
      INSERT INTO pannes (vehicule_id, declarant_id, description, criticite, gps_latitude, gps_longitude, adresse_approx, photo_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const values = [vehicule_id, declarant_id, description, criticite, gps_latitude, gps_longitude, adresse_approx, photo_url];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, statut, vehicule_id }) {
    let sql = `SELECT p.*, v.immatriculation as vehicule_immat 
               FROM pannes p 
               JOIN vehicules v ON p.vehicule_id = v.id 
               WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (statut) {
      sql += ` AND p.statut = $${idx++}`;
      values.push(statut);
    }
    if (vehicule_id) {
      sql += ` AND p.vehicule_id = $${idx++}`;
      values.push(vehicule_id);
    }

    sql += ` ORDER BY p.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ statut, vehicule_id }) {
    let sql = `SELECT COUNT(*) FROM pannes WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (statut) {
      sql += ` AND statut = $${idx++}`;
      values.push(statut);
    }
    if (vehicule_id) {
      sql += ` AND vehicule_id = $${idx++}`;
      values.push(vehicule_id);
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `SELECT p.*, v.immatriculation as vehicule_immat 
                 FROM pannes p 
                 JOIN vehicules v ON p.vehicule_id = v.id 
                 WHERE p.id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = ['statut', 'criticite', 'description'];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE pannes SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }
}

module.exports = new PanneRepository();
