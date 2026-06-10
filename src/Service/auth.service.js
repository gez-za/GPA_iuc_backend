const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const { pool } = require("../Config/database");
const userRepository = require("../Repositories/user.repository");
const profileRepository = require("../Repositories/profile.repository");
const logger = require("../Utils/logger");

/**
 * Service d'Authentification - Orchestrateur
 */

const registerUser = async ({ email, password, role, nom, prenom, telephone }) => {
  logger.info(`[AuthService] Tentative d'inscription : ${email}`);

  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    const err = new Error("Cette adresse email est déjà utilisée.");
    err.statusCode = 409;
    throw err;
  }

  const uuid = randomUUID();
  const passwordHash = await bcrypt.hash(password, 12);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Utilisation des repositories avec le client de transaction
    const user = await userRepository.create({
      uuid,
      email,
      password_hash: passwordHash,
      role: role || 'CHAUFFEUR'
    }, client);

    await profileRepository.create(user.uuid, { 
      nom, 
      prenom, 
      telephone 
    }, client);

    await client.query('COMMIT');

    const token = _signAccessToken(user);
    return { user, token };
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error(`[AuthService] Échec transaction inscription : ${error.message}`);
    throw error;
  } finally {
    client.release();
  }
};

const loginWithPassword = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);

  if (!user || !user.password_hash) {
    const err = new Error("Email ou mot de passe invalide.");
    err.statusCode = 401;
    throw err;
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    const err = new Error("Email ou mot de passe invalide.");
    err.statusCode = 401;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error("Ce compte est désactivé.");
    err.statusCode = 403;
    throw err;
  }

  const profile = await profileRepository.findByUserId(user.uuid);
  
  const token = _signAccessToken(user);
  return { 
    user: { 
        uuid: user.uuid, 
        email: user.email, 
        role: user.role,
        profile 
    }, 
    token 
  };
};

const forgotPassword = async (email) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    // On ne révèle pas si l'email existe pour des raisons de sécurité
    return { message: "Si cet email existe, un lien de réinitialisation sera envoyé." };
  }

  const resetToken = randomUUID();
  const resetTokenHash = await bcrypt.hash(resetToken, 10);
  const expiry = new Date(Date.now() + 3600000); // 1 heure

  await userRepository.setResetToken(user.uuid, resetTokenHash, expiry);

  // Dans une vraie app, on enverrait un email ici
  logger.info(`[AuthService] Reset Token pour ${email} : ${resetToken}`);
  
  return { 
    message: "Lien de réinitialisation généré.",
    debug_token: resetToken // À supprimer en production
  };
};

const resetPassword = async ({ email, token, password }) => {
  const user = await userRepository.getResetInfoByEmail(email);

  if (!user || !user.reset_token) {
    const err = new Error("Token invalide ou expiré.");
    err.statusCode = 400;
    throw err;
  }

  const isTokenValid = await bcrypt.compare(token, user.reset_token);
  const isNotExpired = new Date(user.reset_token_expire) > new Date();

  if (!isTokenValid || !isNotExpired) {
    const err = new Error("Token invalide ou expiré.");
    err.statusCode = 400;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await userRepository.updatePassword(user.uuid, passwordHash);

  return { message: "Mot de passe réinitialisé avec succès." };
};

const checkEmail = async (email) => {
  const user = await userRepository.findByEmail(email);
  return {
    exists: !!user,
    message: user ? "Cet adresse email est déjà utilisée." : "Email disponible."
  };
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
    { uuid: user.uuid, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

module.exports = {
  verifyAccessToken,
  registerUser,
  loginWithPassword,
  forgotPassword,
  checkEmail,
  resetPassword
};
