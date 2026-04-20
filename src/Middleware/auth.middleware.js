const { firebaseAuth } = require("../Config/firebase");
const usersService = require("../Service/users.service");
const { sendError } = require("../Utils/apiResponse");
const logger = require("../Utils/logger");

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(
          res,
          401,
          "Accès non autorisé. Token manquant ou mal formaté."
      );
    }

    const idToken = authHeader.split("Bearer ")[1];

    let decodedToken;
    try {
      decodedToken = await firebaseAuth.verifyIdToken(idToken, true);
    } catch (tokenError) {
      logger.warn(`[Middleware] Token invalide : ${tokenError.code}`);
      const messages = {
        "auth/id-token-expired": "Session expirée. Veuillez vous reconnecter.",
        "auth/id-token-revoked": "Session révoquée. Veuillez vous reconnecter.",
        "auth/invalid-id-token": "Token invalide.",
        "auth/user-disabled": "Compte désactivé.",
      };
      return sendError(
          res,
          401,
          messages[tokenError.code] || "Token d'authentification invalide."
      );
    }

    const user = await usersService.getUserByUid(decodedToken.uid);
    if (!user) {
      return sendError(res, 401, "Profil utilisateur introuvable.");
    }

    if (!user.isActive) {
      return sendError(
          res,
          403,
          "Ce compte a été désactivé. Contactez un administrateur."
      );
    }

    req.user = {
      uid: user.uid,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    logger.error(`[Middleware] Erreur inattendue : ${error.message}`);
    return sendError(res, 500, "Erreur interne du serveur.");
  }
};

/**
 * Middleware : restriction par rôle(s).
 * Doit être utilisé APRÈS le middleware `protect`.
 *
 * Usage :
 *   router.delete('/vehicle/:id', protect, authorize('admin'), controller)
 *   router.get('/report', protect, authorize('admin', 'directeur'), controller)
 *
 * @param {...string} roles - Rôles autorisés
 * @returns {import('express').RequestHandler}
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, "Non authentifié.");
    }

    if (!roles.includes(req.user.role)) {
      logger.warn(
          `[Middleware] Accès refusé : ${req.user.email} (rôle: ${req.user.role}) → requis: ${roles.join(", ")}`
      );
      return sendError(
          res,
          403,
          `Accès refusé. Cette action requiert le rôle : ${roles.join(" ou ")}.`
      );
    }

    next();
  };
};

const protect = verifyFirebaseToken;

module.exports = { verifyFirebaseToken, protect, authorize };
