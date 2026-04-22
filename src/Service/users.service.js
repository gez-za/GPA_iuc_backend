const { query } = require("../Config/database");
const { DEFAULT_ROLE } = require("../Models/auth.model");

const mapUserRow = (row) => ({
  uuid: row.uuid,
  name: row.name,
  email: row.email,
  role: row.role,
  isActive: row.is_active,
  createdAt: row.created_at || null,
  updatedAt: row.updated_at || null,
});

const mapUserWithPassword = (row) => ({
  ...mapUserRow(row),
  passwordHash: row.password_hash,
});

const createUser = async ({ uuid, name, email, passwordHash, role = DEFAULT_ROLE }) => {
  const sql = `
    INSERT INTO users (uuid, name, email, password_hash, role, is_active)
    VALUES ($1::uuid, $2, $3, $4, $5, $6)
    RETURNING uuid, name, email, role, is_active, created_at, updated_at
  `;
  const values = [uuid, name.trim(), email.toLowerCase().trim(), passwordHash, role, true];
  const { rows } = await query(sql, values);
  return mapUserRow(rows[0]);
};

const getUserByUid = async (uuid) => {
  const { rows } = await query(
    `SELECT uuid, name, email, role, is_active, created_at, updated_at 
     FROM users 
     WHERE uuid = $1::uuid`,
    [uuid]
  );
  return rows[0] ? mapUserRow(rows[0]) : null;
};

const getUserByEmail = async (email) => {
  const { rows } = await query(
    `SELECT uuid, name, email, role, is_active, created_at, updated_at, password_hash
     FROM users 
     WHERE email = $1`,
    [email.toLowerCase().trim()]
  );
  return rows[0] ? mapUserWithPassword(rows[0]) : null;
};

const updateUser = async (uuid, data) => {
  const fields = [];
  const values = [];
  let index = 1;

  if (data.name) {
    fields.push(`name = $${index++}`);
    values.push(data.name);
  }
  if (data.role) {
    fields.push(`role = $${index++}`);
    values.push(data.role);
  }
  if (data.isActive !== undefined) {
    fields.push(`is_active = $${index++}`);
    values.push(data.isActive);
  }

  if (fields.length === 0) return getUserByUid(uuid);

  const sql = `
    UPDATE users 
    SET ${fields.join(', ')}, updated_at = NOW() 
    WHERE uuid = $${index}::uuid 
    RETURNING uuid, name, email, role, is_active, created_at, updated_at
  `;

  const { rows } = await query(sql, [...values, uuid]);
  return rows[0] ? mapUserRow(rows[0]) : null;
};

module.exports = {
  createUser,
  getUserByUid,
  getUserByEmail,
  updateUser,
};
