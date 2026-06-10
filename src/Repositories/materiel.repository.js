const { query } = require("../Config/database");

class MaterielRepository {
  async create(data) {
    const { reference, designation, categorie, unite, seuil_alerte, prix_unitaire_xaf } = data;
    const sql = `
      INSERT INTO materiels (reference, designation, categorie, unite, seuil_alerte, prix_unitaire_xaf)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [reference, designation, categorie, unite || 'unité', seuil_alerte || 5, prix_unitaire_xaf || 0];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, categorie, search }) {
    let sql = `SELECT * FROM materiels WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (categorie) {
      sql += ` AND categorie = $${idx++}`;
      values.push(categorie);
    }
    if (search) {
      sql += ` AND (designation ILIKE $${idx} OR reference ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }

    sql += ` ORDER BY designation ASC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ categorie, search }) {
    let sql = `SELECT COUNT(*) FROM materiels WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (categorie) {
      sql += ` AND categorie = $${idx++}`;
      values.push(categorie);
    }
    if (search) {
      sql += ` AND (designation ILIKE $${idx} OR reference ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `SELECT * FROM materiels WHERE id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async findByReference(reference) {
    const sql = `SELECT * FROM materiels WHERE reference = $1`;
    const { rows } = await query(sql, [reference]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = ['designation', 'categorie', 'unite', 'seuil_alerte', 'prix_unitaire_xaf'];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE materiels SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }

  async delete(id) {
    const sql = `DELETE FROM materiels WHERE id = $1::uuid`;
    const { rowCount } = await query(sql, [id]);
    return rowCount > 0;
  }

  async getAlerts() {
    const sql = `SELECT * FROM materiels WHERE quantite_stock <= seuil_alerte ORDER BY designation ASC`;
    const { rows } = await query(sql);
    return rows;
  }
}

module.exports = new MaterielRepository();
