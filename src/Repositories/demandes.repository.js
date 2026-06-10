const { query } = require("../Config/database");

class DemandesRepository {
  async create(data) {
    const { 
      type_demande, vehicule_id, demandeur_id, motif, montant_estime, priorite, details, 
      piece_jointe_url, km_actuel, numero_bon, quantite_estimee, date_validite_bon 
    } = data;
    
    const sql = `
      INSERT INTO demandes (
        type_demande, vehicule_id, demandeur_id, motif, montant_estime, priorite, details, 
        piece_jointe_url, km_actuel, numero_bon, quantite_estimee, date_validite_bon
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    const values = [
        type_demande, vehicule_id, demandeur_id, motif, montant_estime, priorite, details || {}, 
        piece_jointe_url, km_actuel, numero_bon, quantite_estimee, date_validite_bon
    ];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, type_demande, statut, vehicule_id, numero_bon }) {
    let sql = `SELECT d.*, v.immatriculation, p.nom as demandeur_nom, p.prenom as demandeur_prenom 
               FROM demandes d
               JOIN vehicules v ON d.vehicule_id = v.id
               JOIN profiles p ON d.demandeur_id = p.user_id
               WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (type_demande) {
      sql += ` AND d.type_demande = $${idx++}`;
      values.push(type_demande);
    }
    if (statut) {
      sql += ` AND d.statut = $${idx++}`;
      values.push(statut);
    }
    if (vehicule_id) {
      sql += ` AND d.vehicule_id = $${idx++}`;
      values.push(vehicule_id);
    }
    if (numero_bon) {
      sql += ` AND d.numero_bon ILIKE $${idx++}`;
      values.push(`%${numero_bon}%`);
    }

    sql += ` ORDER BY d.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ type_demande, statut, vehicule_id, numero_bon }) {
    let sql = `SELECT COUNT(*) FROM demandes WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (type_demande) {
      sql += ` AND type_demande = $${idx++}`;
      values.push(type_demande);
    }
    if (statut) {
      sql += ` AND statut = $${idx++}`;
      values.push(statut);
    }
    if (vehicule_id) {
      sql += ` AND vehicule_id = $${idx++}`;
      values.push(vehicule_id);
    }
    if (numero_bon) {
        sql += ` AND numero_bon ILIKE $${idx++}`;
        values.push(`%${numero_bon}%`);
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `SELECT d.*, v.immatriculation, p.nom as demandeur_nom, p.prenom as demandeur_prenom 
                 FROM demandes d
                 JOIN vehicules v ON d.vehicule_id = v.id
                 JOIN profiles p ON d.demandeur_id = p.user_id
                 WHERE d.id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = [
        'statut', 'validateur_id', 'motif', 'montant_estime', 'priorite', 'details', 
        'numero_bon', 'quantite_accordee', 'date_emission_bon', 'date_validite_bon', 'date_realisation'
    ];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE demandes SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }
}

module.exports = new DemandesRepository();
