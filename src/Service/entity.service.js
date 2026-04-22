const { query } = require("../Config/database");

const ENTITY_TABLES = Object.freeze({
  users: { table: "users", idColumn: "uuid", idType: "string" },
  profiles: { table: "profiles", idColumn: "id", idType: "string" },
  vehicules: { table: "vehicules", idColumn: "id", idType: "string" },
  pannes: { table: "pannes", idColumn: "id", idType: "string" },
  ordres_travail: { table: "ordres_travail", idColumn: "id", idType: "string" },
  demandes_carburant: { table: "demandes_carburant", idColumn: "id", idType: "string" },
  notifications: { table: "notifications", idColumn: "id", idType: "string" },
  techniciens: { table: "techniciens", idColumn: "id", idType: "string" },
  chauffeurs: { table: "chauffeurs", idColumn: "id", idType: "string" },
});

const getEntityConfig = (entityName) => {
  const config = ENTITY_TABLES[entityName];
  if (!config) {
    const error = new Error(`Ressource inconnue: ${entityName}`);
    error.statusCode = 404;
    throw error;
  }
  return config;
};

const sanitizePayload = (payload, restricted = []) => {
  return Object.entries(payload || {}).reduce((acc, [key, value]) => {
    if (restricted.includes(key)) return acc;
    acc[key] = value;
    return acc;
  }, {});
};

const list = async (entityName) => {
  const { table } = getEntityConfig(entityName);
  const { rows } = await query(`SELECT * FROM ${table} ORDER BY created_at DESC`);
  return rows;
};

const getById = async (entityName, id) => {
  const { table, idColumn, idType } = getEntityConfig(entityName);
  const cast = idType === "string" ? "::uuid" : "";
  const { rows } = await query(`SELECT * FROM ${table} WHERE ${idColumn}${cast} = $1${cast}`, [id]);
  return rows[0] || null;
};

const create = async (entityName, payload) => {
  const { table, idColumn } = getEntityConfig(entityName);
  const cleanPayload = sanitizePayload(payload, [idColumn, "created_at", "updated_at"]);
  const columns = Object.keys(cleanPayload);

  if (columns.length === 0) {
    const { rows } = await query(`INSERT INTO ${table} DEFAULT VALUES RETURNING *`);
    return rows[0];
  }

  const values = columns.map((column) => cleanPayload[column]);
  const placeholders = values.map((_, index) => `$${index + 1}`).join(", ");

  const sql = `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders}) RETURNING *`;
  const { rows } = await query(sql, values);
  return rows[0];
};

const updateById = async (entityName, id, payload) => {
  const { table, idColumn, idType } = getEntityConfig(entityName);
  const cleanPayload = sanitizePayload(payload, [idColumn, "created_at", "updated_at"]);
  const columns = Object.keys(cleanPayload);

  if (columns.length === 0) {
    return getById(entityName, id);
  }

  const values = columns.map((column) => cleanPayload[column]);
  const setClause = columns
    .map((column, index) => `${column} = $${index + 1}`)
    .join(", ");
  
  const cast = idType === "string" ? "::uuid" : "";
  
  const sql = `
    UPDATE ${table}
    SET ${setClause}, updated_at = NOW()
    WHERE ${idColumn}${cast} = $${columns.length + 1}${cast}
    RETURNING *
  `;
  const { rows } = await query(sql, [...values, id]);
  return rows[0] || null;
};

const deleteById = async (entityName, id) => {
  const { table, idColumn, idType } = getEntityConfig(entityName);
  const cast = idType === "string" ? "::uuid" : "";
  const { rowCount } = await query(`DELETE FROM ${table} WHERE ${idColumn}${cast} = $1${cast}`, [id]);
  return rowCount > 0;
};

module.exports = { ENTITY_TABLES, list, getById, create, updateById, deleteById };
