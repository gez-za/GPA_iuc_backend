const { query } = require("../Config/database");

class FournisseurRepository {
  async create(data) {
    const { nom, contact_nom, telephone, email, adresse } = data;
    const sql = `
      INSERT INTO fournisseurs (nom, contact_nom, telephone, email, adresse)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [nom, contact_nom, telephone, email, adresse];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, search }) {
    let sql = `SELECT * FROM fournisseurs WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (search) {
      sql += ` AND (nom ILIKE $${idx} OR email ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }

    sql += ` ORDER BY nom ASC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ search }) {
    let sql = `SELECT COUNT(*) FROM fournisseurs WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (search) {
      sql += ` AND (nom ILIKE $${idx} OR email ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `SELECT * FROM fournisseurs WHERE id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = ['nom', 'contact_nom', 'telephone', 'email', 'adresse'];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE fournisseurs SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }

  async delete(id) {
    const sql = `DELETE FROM fournisseurs WHERE id = $1::uuid`;
    const { rowCount } = await query(sql, [id]);
    return rowCount > 0;
  }

  // Catalogue
  async addToCatalogue(data) {
    const { fournisseur_id, materiel_id, prix_achat_ht, delai_livraison_jours } = data;
    const sql = `
      INSERT INTO catalogue_fournisseurs (fournisseur_id, materiel_id, prix_achat_ht, delai_livraison_jours)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (fournisseur_id, materiel_id) DO UPDATE 
      SET prix_achat_ht = EXCLUDED.prix_achat_ht, 
          delai_livraison_jours = EXCLUDED.delai_livraison_jours
      RETURNING *
    `;
    const values = [fournisseur_id, materiel_id, prix_achat_ht, delai_livraison_jours];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async getCatalogue(fournisseur_id) {
    const sql = `
      SELECT cf.*, m.designation, m.reference, m.categorie
      FROM catalogue_fournisseurs cf
      JOIN materiels m ON cf.materiel_id = m.id
      WHERE cf.fournisseur_id = $1::uuid
    `;
    const { rows } = await query(sql, [fournisseur_id]);
    return rows;
  }
}

module.exports = new FournisseurRepository();
