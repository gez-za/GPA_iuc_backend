const { firebaseAuth } = require("../Config/firebase");
const { DEFAULT_ROLE } = require("../Models/auth.model");
const usersService = require("./users.service");
const logger = require("../Utils/logger");

const registerUser = async ({ name, email, password }) => {
  logger.info(`[AuthService] Tentative d'inscription : ${email}`);

  let firebaseUser;
  try {
    firebaseUser = await firebaseAuth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: false,
      disabled: false,
    });
  } catch (error) {
    logger.error(`[AuthService] Erreur création Firebase Auth : ${error.code}`);
    throw _mapFirebaseAuthError(error);
  }

  const { uid } = firebaseUser;

  try {
    const user = await usersService.createUser({
      uid,
      name,
      email,
      role: DEFAULT_ROLE,
    });
    logger.info(`[AuthService] Utilisateur créé dans PostgreSQL : ${uid}`);
    return user;
  } catch (dbError) {
    logger.error(`[AuthService] Erreur PostgreSQL, rollback Firebase Auth : ${uid}`);
    await firebaseAuth.deleteUser(uid).catch(() => {});
    throw new Error("Erreur lors de la création du profil utilisateur.");
  }
};

const loginWithToken = async (idToken) => {
  logger.info("[AuthService] Vérification du token Firebase...");

  let decodedToken;
  try {
    decodedToken = await firebaseAuth.verifyIdToken(idToken, true);
  } catch (error) {
    logger.warn(`[AuthService] Token invalide : ${error.code}`);
    throw _mapFirebaseTokenError(error);
  }

  const { uid, email = "", name = "" } = decodedToken;

  let user = await usersService.getUserByUid(uid);

  if (!user) {
    user = await usersService.createUser({
      uid,
      name: name || email.split("@")[0] || "Utilisateur",
      email,
      role: DEFAULT_ROLE,
    });
    logger.info(`[AuthService] Profil PostgreSQL auto-créé pour uid=${uid}`);
  }

  if (!user.isActive) {
    throw new Error("Ce compte a été désactivé. Contactez un administrateur.");
  }

  logger.info(`[AuthService] Login réussi pour : ${user.email}`);
  return user;
};

const getUserProfile = async (uid) => {
  const user = await usersService.getUserByUid(uid);
  if (!user) {
    throw new Error("Profil utilisateur introuvable.");
  }
  return user;
};

const _mapFirebaseAuthError = (error) => {
  const errorMap = {
    "auth/email-already-exists": "Cette adresse email est déjà utilisée.",
    "auth/invalid-email": "L'adresse email fournie est invalide.",
    "auth/weak-password": "Le mot de passe est trop faible (minimum 6 caractères).",
    "auth/operation-not-allowed": "L'inscription par email est désactivée.",
  };
  const message = errorMap[error.code] || "Erreur lors de la création du compte.";
  const err = new Error(message);
  err.statusCode = error.code === "auth/email-already-exists" ? 409 : 400;
  return err;
};

const _mapFirebaseTokenError = (error) => {
  const errorMap = {
    "auth/id-token-expired": "Session expirée. Veuillez vous reconnecter.",
    "auth/id-token-revoked": "Session révoquée. Veuillez vous reconnecter.",
    "auth/invalid-id-token": "Token d'authentification invalide.",
    "auth/user-disabled": "Ce compte a été désactivé.",
  };
  const message = errorMap[error.code] || "Authentification échouée.";
  const err = new Error(message);
  err.statusCode = 401;
  return err;
};

module.exports = { registerUser, loginWithToken, getUserProfile };
