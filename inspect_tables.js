const { query } = require('./src/Config/database');
require('dotenv').config();

async function check() {
  const tables = ['ordres_travail', 'demandes_carburant', 'notifications', 'techniciens', 'chauffeurs'];
  for (const table of tables) {
    try {
      const { rows } = await query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = $1
      `, [table]);
      
      if (rows.length === 0) {
        console.log(`Table ${table} : Vide ou inexistante.`);
      } else {
        const cols = rows.map(r => `${r.column_name} (${r.data_type})`).join(', ');
        console.log(`Table ${table} : ${cols}`);
      }
    } catch (e) {
      console.log(`Erreur table ${table} : ${e.message}`);
    }
  }
  process.exit(0);
}

check();
