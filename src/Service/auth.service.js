const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const { DEFAULT_ROLE } = require("../Models/auth.model");
const usersService = require("./users.service");
const logger = require("../Utils/logger");

const registerUser = async ({ name, email, password }) => {
  logger.info(`[AuthService] Tentative d'inscription : ${email}`);

  const existingUser = await usersService.getUserByEmail(email);
  if (existingUser) {
    const err = new Error("Cette adresse email est déjà utilisée.");
    err.statusCode = 409;
    throw err;
  }

  const uid = randomUUID();
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await usersService.createUser({
      uid,
      name,
      email,
      passwordHash,
      role: DEFAULT_ROLE,
    });
    const token = _signAccessToken(user);
    return { user, token };
  } catch (dbError) {
    logger.error(`[AuthService] Erreur PostgreSQL création utilisateur : ${uid}`);
    throw new Error("Erreur lors de la création du profil utilisateur.");
  }
};

const loginWithPassword = async ({ email, password }) => {
  const user = await usersService.getUserByEmail(email);

  if (!user || !user.passwordHash) {
    const err = new Error("Email ou mot de passe invalide.");
    err.statusCode = 401;
    throw err;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    const err = new Error("Email ou mot de passe invalide.");
    err.statusCode = 401;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error("Ce compte a été désactivé. Contactez un administrateur.");
    err.statusCode = 403;
    throw err;
  }

  logger.info(`[AuthService] Login réussi pour : ${user.email}`);
  const token = _signAccessToken(user);
  return { user: _sanitizeUser(user), token };
};

const getUserProfile = async (uid) => {
  const user = await usersService.getUserByUid(uid);
  if (!user) {
    throw new Error("Profil utilisateur introuvable.");
  }
  return _sanitizeUser(user);
};

const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    const err = new Error("Token d'authentification invalide.");
    err.statusCode = 401;
    throw err;
  }
};

const _signAccessToken = (user) =>
  jwt.sign(
    { uid: user.uid, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

const _sanitizeUser = (user) => ({
  uid: user.uid,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

module.exports = {
  registerUser,
  loginWithPassword,
  getUserProfile,
  verifyAccessToken,
};
