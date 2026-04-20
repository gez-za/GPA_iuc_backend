const { Pool } = require("pg");

const databaseUrl = process.env.DATABASE_URL;

const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl:
        process.env.PG_SSL === "true"
          ? { rejectUnauthorized: false }
          : false,
    })
  : new Pool({
      host: process.env.PG_HOST || "localhost",
      port: Number(process.env.PG_PORT || 5432),
      database: process.env.PG_DATABASE || "fleet_iuc",
      user: process.env.PG_USER || "postgres",
      password: process.env.PG_PASSWORD || "",
      ssl:
        process.env.PG_SSL === "true"
          ? { rejectUnauthorized: false }
          : false,
      max: Number(process.env.PG_POOL_MAX || 10),
      idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS || 30000),
      connectionTimeoutMillis: Number(process.env.PG_CONNECT_TIMEOUT_MS || 5000),
    });

const query = (text, params = []) => pool.query(text, params);

module.exports = { pool, query };
