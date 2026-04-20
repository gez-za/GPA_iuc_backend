/**
 * ============================================================
 * AutoPark IUC - Contrôleur d'authentification
 * ============================================================
 * Orchestration HTTP : reçoit la requête, délègue au service,
 * retourne la réponse. Pas de logique métier ici.
 */

const authService = require("../Service/auth.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");
const logger = require("../Utils/logger");

/**
 * POST /api/v1/auth/register
 * Inscription d'un nouvel utilisateur.
 *
 * Body : { name, email, password, confirmPassword }
 * ⚠️ Le rôle est attribué par le service (non reçu du client).
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const newUser = await authService.registerUser({ name, email, password });

    logger.info(`[AuthController] Inscription réussie : ${email}`);

    return sendSuccess(res, 201, "Compte créé avec succès.", { user: newUser });
  } catch (error) {
    logger.error(`[AuthController] Erreur register : ${error.message}`);
    const statusCode = error.statusCode || 500;
    return sendError(res, statusCode, error.message);
  }
};

/**
 * POST /api/v1/auth/login
 * Connexion via Firebase ID Token.
 *
 * Body : { idToken }
 * Flux : Flutter login → Firebase ID Token → envoyé ici → vérification → profil
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const login = async (req, res) => {
  try {
    const { idToken } = req.body;

    const user = await authService.loginWithToken(idToken);

    logger.info(`[AuthController] Login réussi : ${user.email}`);

    return sendSuccess(res, 200, "Connexion réussie.", { user });
  } catch (error) {
    logger.error(`[AuthController] Erreur login : ${error.message}`);
    const statusCode = error.statusCode || 401;
    return sendError(res, statusCode, error.message);
  }
};

/**
 * GET /api/v1/auth/me
 * Retourne le profil de l'utilisateur actuellement connecté.
 * Route protégée : nécessite un token valide (middleware protect).
 *
 * @param {import('express').Request} req - req.user injecté par le middleware
 * @param {import('express').Response} res
 */
const getMe = async (req, res) => {
  try {
    // req.user est injecté par le middleware protect
    const userProfile = await authService.getUserProfile(req.user.uid);

    return sendSuccess(res, 200, "Profil récupéré avec succès.", {
      user: {
        uid: userProfile.uid,
        name: userProfile.name,
        email: userProfile.email,
        role: userProfile.role,
        createdAt: userProfile.createdAt,
      },
    });
  } catch (error) {
    logger.error(`[AuthController] Erreur getMe : ${error.message}`);
    return sendError(res, 500, error.message);
  }
};

module.exports = { register, login, getMe };