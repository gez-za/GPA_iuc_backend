const { query } = require("../Config/database");

class DepensesRepository {
  async create(data) {
    const { demande_id, vehicule_id, type_depense, montant_reel, date_depense, justificatif_url, description, created_by } = data;
    const sql = `
      INSERT INTO depenses (demande_id, vehicule_id, type_depense, montant_reel, date_depense, justificatif_url, description, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const values = [demande_id, vehicule_id, type_depense, montant_reel, date_depense || new Date(), justificatif_url, description, created_by];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, vehicule_id, type_depense, date_debut, date_fin }) {
    let sql = `SELECT d.*, 
                json_build_object(
                  'id', v.id,
                  'immatriculation', v.immatriculation,
                  'marque', v.marque,
                  'modele', v.modele
                ) as vehicule,
                json_build_object(
                  'id', u.uuid,
                  'nom', p.nom,
                  'prenom', p.prenom,
                  'email', u.email
                ) as createur
               FROM depenses d
               JOIN vehicules v ON d.vehicule_id = v.id
               JOIN users u ON d.created_by = u.uuid
               LEFT JOIN profiles p ON u.uuid = p.user_id
               WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (vehicule_id) {
      sql += ` AND d.vehicule_id = $${idx++}`;
      values.push(vehicule_id);
    }
    if (type_depense) {
      sql += ` AND d.type_depense = $${idx++}`;
      values.push(type_depense);
    }
    if (date_debut) {
      sql += ` AND d.date_depense >= $${idx++}`;
      values.push(date_debut);
    }
    if (date_fin) {
      sql += ` AND d.date_depense <= $${idx++}`;
      values.push(date_fin);
    }

    sql += ` ORDER BY d.date_depense DESC, d.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async findById(id) {
    const sql = `SELECT d.*, 
                  json_build_object(
                    'id', v.id,
                    'immatriculation', v.immatriculation,
                    'marque', v.marque,
                    'modele', v.modele
                  ) as vehicule,
                  json_build_object(
                    'id', u.uuid,
                    'nom', p.nom,
                    'prenom', p.prenom,
                    'email', u.email
                  ) as createur
                 FROM depenses d
                 JOIN vehicules v ON d.vehicule_id = v.id
                 JOIN users u ON d.created_by = u.uuid
                 LEFT JOIN profiles p ON u.uuid = p.user_id
                 WHERE d.id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async count({ vehicule_id, type_depense, date_debut, date_fin }) {
    let sql = `SELECT COUNT(*) FROM depenses WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (vehicule_id) {
      sql += ` AND vehicule_id = $${idx++}`;
      values.push(vehicule_id);
    }
    if (type_depense) {
      sql += ` AND type_depense = $${idx++}`;
      values.push(type_depense);
    }
    if (date_debut) {
        sql += ` AND date_depense >= $${idx++}`;
        values.push(date_debut);
    }
    if (date_fin) {
        sql += ` AND date_depense <= $${idx++}`;
        values.push(date_fin);
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async getStats() {
    const sqlTotal = `SELECT SUM(montant_reel) as total FROM depenses`;
    const sqlByType = `SELECT type_depense, SUM(montant_reel) as total FROM depenses GROUP BY type_depense`;
    const sqlByMonth = `
      SELECT TO_CHAR(date_depense, 'YYYY-MM') as month, SUM(montant_reel) as total 
      FROM depenses 
      GROUP BY month 
      ORDER BY month DESC 
      LIMIT 12
    `;
    const sqlByVehicle = `
      SELECT v.immatriculation, SUM(d.montant_reel) as total 
      FROM depenses d
      JOIN vehicules v ON d.vehicule_id = v.id
      GROUP BY v.immatriculation
      ORDER BY total DESC
      LIMIT 10
    `;

    const [total, byType, byMonth, byVehicle] = await Promise.all([
      query(sqlTotal),
      query(sqlByType),
      query(sqlByMonth),
      query(sqlByVehicle)
    ]);

    return {
      total_global: parseFloat(total.rows[0].total) || 0,
      par_type: byType.rows,
      mensuel: byMonth.rows,
      par_vehicule: byVehicle.rows
    };
  }
}

module.exports = new DepensesRepository();
