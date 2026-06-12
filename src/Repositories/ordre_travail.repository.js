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
    let sql = `SELECT ot.*, 
                json_build_object(
                  'id', p.id,
                  'description', p.description,
                  'criticite', p.criticite,
                  'statut', p.statut
                ) as panne,
                json_build_object(
                  'id', v.id,
                  'immatriculation', v.immatriculation,
                  'marque', v.marque,
                  'modele', v.modele
                ) as vehicule,
                CASE WHEN ot.technicien_id IS NOT NULL THEN
                  json_build_object(
                    'id', t.id,
                    'nom', pr_t.nom,
                    'prenom', pr_t.prenom,
                    'specialite', t.specialite
                  )
                ELSE NULL END as technicien,
                CASE WHEN ot.chef_atelier_id IS NOT NULL THEN
                  json_build_object(
                    'id', u_c.uuid,
                    'nom', pr_c.nom,
                    'prenom', pr_c.prenom
                  )
                ELSE NULL END as chef_atelier
               FROM ordres_travail ot
               JOIN pannes p ON ot.panne_id = p.id
               JOIN vehicules v ON p.vehicule_id = v.id
               LEFT JOIN techniciens t ON ot.technicien_id = t.id
               LEFT JOIN users u_t ON t.user_id = u_t.uuid
               LEFT JOIN profiles pr_t ON u_t.uuid = pr_t.user_id
               LEFT JOIN users u_c ON ot.chef_atelier_id = u_c.uuid
               LEFT JOIN profiles pr_c ON u_c.uuid = pr_c.user_id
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
    const sql = `SELECT ot.*, 
                  json_build_object(
                    'id', p.id,
                    'description', p.description,
                    'criticite', p.criticite,
                    'statut', p.statut
                  ) as panne,
                  json_build_object(
                    'id', v.id,
                    'immatriculation', v.immatriculation,
                    'marque', v.marque,
                    'modele', v.modele
                  ) as vehicule,
                  CASE WHEN ot.technicien_id IS NOT NULL THEN
                    json_build_object(
                      'id', t.id,
                      'nom', pr_t.nom,
                      'prenom', pr_t.prenom,
                      'specialite', t.specialite
                    )
                  ELSE NULL END as technicien,
                  CASE WHEN ot.chef_atelier_id IS NOT NULL THEN
                    json_build_object(
                      'id', u_c.uuid,
                      'nom', pr_c.nom,
                      'prenom', pr_c.prenom
                    )
                  ELSE NULL END as chef_atelier
                 FROM ordres_travail ot
                 JOIN pannes p ON ot.panne_id = p.id
                 JOIN vehicules v ON p.vehicule_id = v.id
                 LEFT JOIN techniciens t ON ot.technicien_id = t.id
                 LEFT JOIN users u_t ON t.user_id = u_t.uuid
                 LEFT JOIN profiles pr_t ON u_t.uuid = pr_t.user_id
                 LEFT JOIN users u_c ON ot.chef_atelier_id = u_c.uuid
                 LEFT JOIN profiles pr_c ON u_c.uuid = pr_c.user_id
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
