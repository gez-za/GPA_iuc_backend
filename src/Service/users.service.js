const { query } = require("../Config/database");
const { DEFAULT_ROLE } = require("../Models/auth.model");

const mapUserRow = (row) => ({
  uid: row.uid,
  name: row.name,
  email: row.email,
  role: row.role,
  isActive: row.is_active,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const createUser = async ({ uid, name, email, role = DEFAULT_ROLE }) => {
  const sql = `
    INSERT INTO users (uid, name, email, role, is_active)
    VALUES ($1, $2, $3, $4, true)
    RETURNING uid, name, email, role, is_active, created_at, updated_at
  `;
  const values = [uid, name.trim(), email.toLowerCase().trim(), role];
  const { rows } = await query(sql, values);
  return mapUserRow(rows[0]);
};

const getUserByUid = async (uid) => {
  const { rows } = await query(
    `SELECT uid, name, email, role, is_active, created_at, updated_at FROM users WHERE uid = $1`,
    [uid]
  );
  return rows[0] ? mapUserRow(rows[0]) : null;
};

const getUserByEmail = async (email) => {
  const { rows } = await query(
    `SELECT uid, name, email, role, is_active, created_at, updated_at FROM users WHERE email = $1`,
    [email.toLowerCase().trim()]
  );
  return rows[0] ? mapUserRow(rows[0]) : null;
};

module.exports = {
  createUser,
  getUserByUid,
  getUserByEmail,
};
