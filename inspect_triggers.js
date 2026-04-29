const { query } = require('./src/Config/database');
require('dotenv').config();

async function check() {
  try {
    console.log("--- Vérification des Triggers ---");
    const { rows: triggers } = await query(`
      SELECT tgname, relname as table_name
      FROM pg_trigger t
      JOIN pg_class c ON t.tgrelid = c.oid
      WHERE t.tgisinternal = false
    `);
    console.log("Triggers trouvés :", triggers);

    console.log("\n--- Vérification du contenu des fonctions de trigger ---");
    for (const trg of triggers) {
        const { rows: func } = await query(`
            SELECT prosrc 
            FROM pg_proc p 
            JOIN pg_trigger t ON p.oid = t.tgfoid 
            WHERE t.tgname = $1
        `, [trg.tgname]);
        console.log(`Fonction pour ${trg.tgname} :`, func[0]?.prosrc);
    }

  } catch (e) {
    console.log(`Erreur : ${e.message}`);
  }
  process.exit(0);
}

check();
