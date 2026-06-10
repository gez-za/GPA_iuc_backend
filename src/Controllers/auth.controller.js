const authService = require("../Service/auth.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

/**
 * Controller pour la gestion de l'authentification.
 */
class AuthController {
  /**
   * Inscription d'un nouvel utilisateur.
   */
  async register(req, res) {
    try {
      const { email, password, role, nom, prenom, telephone } = req.body;
      const result = await authService.registerUser({ 
        email, 
        password, 
        role, 
        nom, 
        prenom, 
        telephone 
      });
      
      return sendSuccess(res, 201, "Compte créé avec succès.", result);
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  /**
   * Connexion utilisateur.
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.loginWithPassword({ email, password });
      return sendSuccess(res, 200, "Connexion réussie.", result);
    } catch (error) {
      return sendError(res, error.statusCode || 401, error.message);
    }
  }

  /**
   * Demander la réinitialisation du mot de passe.
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      return sendSuccess(res, 200, result.message, { token: result.debug_token });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Vérifier l'existence d'un email.
   */
  async checkEmail(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.checkEmail(email);
      return sendSuccess(res, 200, result.message, { exists: result.exists });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  /**
   * Réinitialiser le mot de passe.
   */
  async resetPassword(req, res) {
    try {
      const { email, token, password } = req.body;
      const result = await authService.resetPassword({ email, token, password });
      return sendSuccess(res, 200, result.message);
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  /**
   * Récupérer les infos de l'utilisateur connecté (via Token).
   */
  async getMe(req, res) {
    try {
      // req.user est injecté par le middleware 'protect'
      const { query } = require("../Config/database");
      const sql = `
        SELECT u.uuid, u.email, u.role, u.is_active,
               p.nom, p.prenom, p.telephone, p.adresse, p.photo_url
        FROM users u
        LEFT JOIN profiles p ON u.uuid = p.user_id
        WHERE u.uuid = $1
      `;
      const { rows } = await query(sql, [req.user.uuid]);
      
      if (!rows[0]) return sendError(res, 404, "Utilisateur introuvable.");

      return sendSuccess(res, 200, "Profil récupéré.", { user: rows[0] });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new AuthController();

