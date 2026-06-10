require("dotenv").config();
const { pool } = require("./src/Config/database");

async function addRole() {
  console.log(`[Migration] Ajout du rôle CHEF_CHAUFFEUR à l'ENUM user_role...`);

  const client = await pool.connect();
  try {
    // ALTER TYPE cannot run inside a transaction block in some versions or scenarios
    // But adding a value is usually fine if not in a transaction, but let's try it.
    await client.query("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'CHEF_CHAUFFEUR'");
    console.log(`[Migration] Rôle CHEF_CHAUFFEUR ajouté avec succès.`);
  } catch (error) {
    if (error.code === '42710') { // duplicate_object
      console.log(`[Migration] Le rôle CHEF_CHAUFFEUR existe déjà.`);
    } else {
      console.error(`[Migration] Erreur lors de l'ajout du rôle :`, error.message);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

addRole();
