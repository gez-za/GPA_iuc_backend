const authService = require("../Service/auth.service");
const usersService = require("../Service/users.service");
const { sendError } = require("../Utils/apiResponse");
const logger = require("../Utils/logger");

const verifyAccessToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(
          res,
          401,
          "Accès non autorisé. Token manquant ou mal formaté."
      );
    }

    const token = authHeader.split("Bearer ")[1];
    const decodedToken = authService.verifyAccessToken(token);

    const user = await usersService.getUserByUid(decodedToken.uuid);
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
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    logger.error(`[Middleware] Erreur inattendue : ${error.message}`);
    return sendError(res, error.statusCode || 500, error.message);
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

const protect = verifyAccessToken;

module.exports = { verifyAccessToken, protect, authorize };
