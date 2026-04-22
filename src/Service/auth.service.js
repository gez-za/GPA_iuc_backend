const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const { DEFAULT_ROLE } = require("../Models/auth.model");
const usersService = require("./users.service");
const profilesService = require("./profiles.service");
const logger = require("../Utils/logger");

const registerUser = async ({ name, email, password }) => {
  logger.info(`[AuthService] Tentative d'inscription : ${email}`);

  const existingUser = await usersService.getUserByEmail(email);
  if (existingUser) {
    const err = new Error("Cette adresse email est déjà utilisée.");
    err.statusCode = 409;
    throw err;
  }

  const uuid = randomUUID();
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    // 1. Création de l'utilisateur (auth)
    const user = await usersService.createUser({
      uuid,
      name,
      email,
      passwordHash,
      role: DEFAULT_ROLE,
    });

    // 2. Création du profil initial (info perso)
    // On splitte le 'name' pour remplir nom/prenom si possible
    const nameParts = name.split(" ");
    const prenom = nameParts[0];
    const nom = nameParts.slice(1).join(" ") || prenom;

    await profilesService.createInitialProfile(user.uuid, { nom, prenom });

    const token = _signAccessToken(user);
    return { user, token };
  } catch (dbError) {
    logger.error(`[AuthService] Erreur PostgreSQL création utilisateur (${uuid}) : ${dbError.message}`);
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
  
  // On récupère aussi les infos de profil pour le retour
  const profile = await profilesService.getProfileByUserId(user.uuid);
  
  const token = _signAccessToken(user);
  return { 
    user: { ..._sanitizeUser(user), profile }, 
    token 
  };
};

const getUserProfile = async (uuid) => {
  const user = await usersService.getUserByUid(uuid);
  if (!user) {
    throw new Error("Profil utilisateur introuvable.");
  }
  
  const profile = await profilesService.getProfileByUserId(uuid);
  
  return {
    ..._sanitizeUser(user),
    profile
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

const _sanitizeUser = (user) => ({
  uuid: user.uuid,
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
