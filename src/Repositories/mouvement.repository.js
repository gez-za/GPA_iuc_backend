const { query } = require("../Config/database");

class MouvementRepository {
  async create(data) {
    const { materiel_id, ot_id, type, quantite, motif, operateur_id } = data;
    const sql = `
      INSERT INTO mouvements_stock (materiel_id, ot_id, type, quantite, motif, operateur_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [materiel_id, ot_id || null, type, quantite, motif, operateur_id];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, materiel_id, type }) {
    let sql = `SELECT ms.*, 
                json_build_object(
                  'id', m.id,
                  'designation', m.designation,
                  'reference', m.reference
                ) as materiel,
                json_build_object(
                  'id', u.uuid,
                  'nom', p.nom,
                  'prenom', p.prenom,
                  'email', u.email
                ) as operateur
               FROM mouvements_stock ms
               JOIN materiels m ON ms.materiel_id = m.id
               JOIN users u ON ms.operateur_id = u.uuid
               LEFT JOIN profiles p ON u.uuid = p.user_id
               WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (materiel_id) {
      sql += ` AND ms.materiel_id = $${idx++}`;
      values.push(materiel_id);
    }
    if (type) {
      sql += ` AND ms.type = $${idx++}`;
      values.push(type);
    }

    sql += ` ORDER BY ms.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ materiel_id, type }) {
    let sql = `SELECT COUNT(*) FROM mouvements_stock WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (materiel_id) {
      sql += ` AND materiel_id = $${idx++}`;
      values.push(materiel_id);
    }
    if (type) {
      sql += ` AND type = $${idx++}`;
      values.push(type);
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `SELECT ms.*, 
                  json_build_object(
                    'id', m.id,
                    'designation', m.designation,
                    'reference', m.reference
                  ) as materiel,
                  json_build_object(
                    'id', u.uuid,
                    'nom', p.nom,
                    'prenom', p.prenom,
                    'email', u.email
                  ) as operateur
                 FROM mouvements_stock ms
                 JOIN materiels m ON ms.materiel_id = m.id
                 JOIN users u ON ms.operateur_id = u.uuid
                 LEFT JOIN profiles p ON u.uuid = p.user_id
                 WHERE ms.id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }
}

module.exports = new MouvementRepository();
