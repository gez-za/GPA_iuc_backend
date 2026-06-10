const { query } = require("../Config/database");

class OrdreTravailRepository {
  async create(data) {
    const { panne_id, technicien_id, chef_atelier_id, description_travaux } = data;
    const sql = `
      INSERT INTO ordres_travail (panne_id, technicien_id, chef_atelier_id, description_travaux)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [panne_id, technicien_id, chef_atelier_id, description_travaux];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, statut }) {
    let sql = `SELECT ot.*, p.description as panne_desc, v.immatriculation
               FROM ordres_travail ot
               JOIN pannes p ON ot.panne_id = p.id
               JOIN vehicules v ON p.vehicule_id = v.id
               WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (statut) {
      sql += ` AND ot.statut = $${idx++}`;
      values.push(statut);
    }

    sql += ` ORDER BY ot.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ statut }) {
    let sql = `SELECT COUNT(*) FROM ordres_travail WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (statut) {
      sql += ` AND statut = $${idx++}`;
      values.push(statut);
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `SELECT ot.*, p.description as panne_desc, v.immatriculation
                 FROM ordres_travail ot
                 JOIN pannes p ON ot.panne_id = p.id
                 JOIN vehicules v ON p.vehicule_id = v.id
                 WHERE ot.id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = ['statut', 'description_travaux', 'cout_total_xaf', 'date_debut', 'date_fin', 'technicien_id'];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE ordres_travail SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }
}

module.exports = new OrdreTravailRepository();
