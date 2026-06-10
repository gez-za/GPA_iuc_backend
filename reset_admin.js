require("dotenv").config();
const { pool } = require("./src/Config/database");
const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");

async function resetAdmin() {
  const email = "admin@iuc.com";
  const password = "Admin123";
  const role = "ADMIN";

  console.log(`[ResetAdmin] Début de la réinitialisation de l'administrateur...`);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Supprimer les anciens administrateurs
    // Le profile sera supprimé automatiquement grâce à ON DELETE CASCADE sur user_id
    const deleteRes = await client.query("DELETE FROM users WHERE role = $1", [role]);
    console.log(`[ResetAdmin] ${deleteRes.rowCount} ancien(s) administrateur(s) supprimé(s).`);

    // 2. Préparer le nouvel administrateur
    const uuid = randomUUID();
    const passwordHash = await bcrypt.hash(password, 12);

    // 3. Insérer le nouvel utilisateur
    const userRes = await client.query(
      `INSERT INTO users (uuid, email, password_hash, role, is_active) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING uuid, email`,
      [uuid, email, passwordHash, role, true]
    );
    const newUser = userRes.rows[0];
    console.log(`[ResetAdmin] Utilisateur créé : ${newUser.email} (${newUser.uuid})`);

    // 4. Insérer le profil associé
    await client.query(
      `INSERT INTO profiles (user_id, nom, prenom, telephone) 
       VALUES ($1, $2, $3, $4)`,
      [newUser.uuid, "IUC", "ADMIN", "000000000"]
    );
    console.log(`[ResetAdmin] Profil créé pour l'administrateur.`);

    await client.query("COMMIT");
    console.log(`[ResetAdmin] Succès ! L'administrateur a été réinitialisé.`);
    console.log(`[ResetAdmin] Email : ${email}`);
    console.log(`[ResetAdmin] Password : ${password}`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(`[ResetAdmin] Erreur lors de la réinitialisation :`, error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

resetAdmin();
