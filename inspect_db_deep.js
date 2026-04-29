const { query } = require('./src/Config/database');
require('dotenv').config();

async function check() {
  try {
    console.log("--- Vérification des Colonnes de USERS ---");
    const { rows: cols } = await query(`
      SELECT column_name, column_default, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
    console.log(cols);

    console.log("\n--- Vérification des Index sur USERS ---");
    const { rows: indexes } = await query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'users'
    `);
    console.log(indexes);

  } catch (e) {
    console.log(`Erreur : ${e.message}`);
  }
  process.exit(0);
}

check();
