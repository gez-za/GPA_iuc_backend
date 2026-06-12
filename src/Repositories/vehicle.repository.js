const { query } = require("../Config/database");

/**
 * Repository pour la gestion des véhicules avec gestion des affectations.
 */
class VehicleRepository {
  async create(data) {
    const { 
      immatriculation, marque, modele, categorie, statut, 
      km_actuel, annee, numero_chassis, image 
    } = data;

    const sql = `
      INSERT INTO vehicules (
        immatriculation, marque, modele, categorie, statut, 
        km_actuel, annee, numero_chassis, image
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [immatriculation, marque, modele, categorie, statut, km_actuel, annee, numero_chassis, image];
    const { rows } = await query(sql, values);
    return rows[0];
  }

  async findAll({ limit, offset, search, filters, sortBy, sortOrder }) {
    let sql = `
      SELECT v.*, 
             CASE WHEN ac.id IS NOT NULL THEN
               json_build_object(
                 'id', c.id,
                 'nom', p.nom,
                 'prenom', p.prenom,
                 'affectation_id', ac.id
               )
             ELSE NULL END as chauffeur
      FROM vehicules v
      LEFT JOIN affectation_chauffeur ac ON v.id = ac.vehicule_id AND ac.actif = true
      LEFT JOIN chauffeurs c ON ac.chauffeur_id = c.id
      LEFT JOIN users u ON c.user_id = u.uuid
      LEFT JOIN profiles p ON u.uuid = p.user_id
      WHERE 1=1
    `;
    const values = [];
    let idx = 1;

    if (search) {
      sql += ` AND (v.immatriculation ILIKE $${idx} OR v.marque ILIKE $${idx} OR v.modele ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }

    if (filters.categorie) {
      sql += ` AND v.categorie = $${idx}`;
      values.push(filters.categorie);
      idx++;
    }

    if (filters.statut) {
      sql += ` AND v.statut = $${idx}`;
      values.push(filters.statut);
      idx++;
    }

    const allowedSortFields = ["created_at", "updated_at", "annee", "km_actuel", "marque"];
    const finalSortBy = allowedSortFields.includes(sortBy) ? `v.${sortBy}` : "v.created_at";
    const finalSortOrder = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

    sql += ` ORDER BY ${finalSortBy} ${finalSortOrder} LIMIT $${idx} OFFSET $${idx + 1}`;
    values.push(limit, offset);

    const { rows } = await query(sql, values);
    return rows;
  }

  async count({ search, filters }) {
    let sql = `SELECT COUNT(*) FROM vehicules v WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (search) {
      sql += ` AND (v.immatriculation ILIKE $${idx} OR v.marque ILIKE $${idx} OR v.modele ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }

    if (filters.categorie) {
      sql += ` AND v.categorie = $${idx}`;
      values.push(filters.categorie);
      idx++;
    }

    if (filters.statut) {
      sql += ` AND v.statut = $${idx}`;
      values.push(filters.statut);
      idx++;
    }

    const { rows } = await query(sql, values);
    return parseInt(rows[0].count);
  }

  async findById(id) {
    const sql = `
      SELECT v.*, 
             CASE WHEN ac.id IS NOT NULL THEN
               json_build_object(
                 'id', c.id,
                 'nom', p.nom,
                 'prenom', p.prenom,
                 'affectation_id', ac.id
               )
             ELSE NULL END as chauffeur
      FROM vehicules v
      LEFT JOIN affectation_chauffeur ac ON v.id = ac.vehicule_id AND ac.actif = true
      LEFT JOIN chauffeurs c ON ac.chauffeur_id = c.id
      LEFT JOIN users u ON c.user_id = u.uuid
      LEFT JOIN profiles p ON u.uuid = p.user_id
      WHERE v.id = $1::uuid
    `;
    const { rows } = await query(sql, [id]);
    return rows[0];
  }

  async findByImmatriculation(immat) {
    const { rows } = await query(`SELECT * FROM vehicules WHERE immatriculation = $1`, [immat]);
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let idx = 1;

    const allowedFields = ['immatriculation', 'marque', 'modele', 'categorie', 'statut', 'km_actuel', 'annee', 'numero_chassis', 'image'];
    
    Object.entries(data).forEach(([key, val]) => {
      if (allowedFields.includes(key) && val !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(val);
      }
    });

    if (fields.length === 0) return this.findById(id);

    const sql = `UPDATE vehicules SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx}::uuid RETURNING *`;
    const { rows } = await query(sql, [...values, id]);
    return rows[0];
  }

  async delete(id) {
    const { rowCount } = await query(`DELETE FROM vehicules WHERE id = $1::uuid`, [id]);
    return rowCount > 0;
  }

  /**
   * Gère l'affectation d'un chauffeur (désactive l'ancienne, crée la nouvelle)
   */
  async assignChauffeur(vehiculeId, chauffeurId) {
    const { pool } = require("../Config/database");
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Désactiver l'affectation actuelle du véhicule
      await client.query(
        `UPDATE affectation_chauffeur SET actif = false, date_fin = NOW() WHERE vehicule_id = $1 AND actif = true`,
        [vehiculeId]
      );

      // 2. Créer la nouvelle affectation
      const sql = `
        INSERT INTO affectation_chauffeur (vehicule_id, chauffeur_id, date_debut, actif)
        VALUES ($1, $2, NOW(), true)
        RETURNING *
      `;
      const { rows } = await client.query(sql, [vehiculeId, chauffeurId]);

      await client.query('COMMIT');
      return rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getAffectationsHistory(vehiculeId) {
    const sql = `
      SELECT ac.*, 
             p.nom as chauffeur_nom, 
             p.prenom as chauffeur_prenom
      FROM affectation_chauffeur ac
      JOIN chauffeurs c ON ac.chauffeur_id = c.id
      JOIN users u ON c.user_id = u.uuid
      JOIN profiles p ON u.uuid = p.user_id
      WHERE ac.vehicule_id = $1::uuid
      ORDER BY ac.created_at DESC
    `;
    const { rows } = await query(sql, [vehiculeId]);
    return rows;
  }
}

module.exports = new VehicleRepository();
