const { query } = require("../Config/database");

class DemandeCarburantRepository {
  async create(data) {
    const { vehicule_id, chauffeur_id, motif, km_actuel, quantite_estimee_litres } = data;
    const sql = `
      INSERT INTO demandes_carburant (vehicule_id, chauffeur_id, motif, km_actuel, quantite_estimee_litres)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [vehicule_id, chauffeur_id, motif, km_actuel, quantite_estimee_litres];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, statut }) {
    let sql = `SELECT dc.*, v.immatriculation, p.nom, p.prenom
               FROM demandes_carburant dc
               JOIN vehicules v ON dc.vehicule_id = v.id
               JOIN chauffeurs c ON dc.chauffeur_id = c.id
               JOIN users u ON c.user_id = u.uuid
               JOIN profiles p ON u.uuid = p.user_id
               WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (statut) {
      sql += ` AND dc.statut = $${idx++}`;
      values.push(statut);
    }

    sql += ` ORDER BY dc.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async findById(id) {
    const sql = `SELECT dc.*, v.immatriculation, p.nom, p.prenom
                 FROM demandes_carburant dc
                 JOIN vehicules v ON dc.vehicule_id = v.id
                 JOIN chauffeurs c ON dc.chauffeur_id = c.id
                 JOIN users u ON c.user_id = u.uuid
                 JOIN profiles p ON u.uuid = p.user_id
                 WHERE dc.id = $1::uuid`;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;
    const allowed = [
      'statut', 'validateur_atelier_id', 'validateur_direction_id', 
      'numero_bon', 'montant_xaf', 'quantite_autorisee_litres', 
      'station_autorisee', 'date_emission_bon', 'date_validite_bon',
      'quantite_reelle_litres', 'montant_reel_xaf', 'date_ravitaillement'
    ];

    Object.entries(data).forEach(([key, val]) => {
      if (allowed.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE demandes_carburant SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }
}

module.exports = new DemandeCarburantRepository();
