const usersService = require("../Service/users.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class UserController {
  async getAllUsers(req, res) {
    try {
      // Pour l'instant on réutilise query simple ou on ajoute une méthode list dans le service
      const { query } = require("../Config/database");
      const { rows } = await query("SELECT uuid, email, role, is_active FROM users ORDER BY created_at DESC");
      return sendSuccess(res, 200, "Utilisateurs récupérés avec succès", { users: rows });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getUserById(req, res) {
    try {
      const user = await usersService.getUserByUid(req.params.id);
      if (!user) return sendError(res, 404, "Utilisateur introuvable");
      return sendSuccess(res, 200, "Utilisateur récupéré", { user });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async updateUser(req, res) {
    try {
      const user = await usersService.updateUser(req.params.id, req.body);
      if (!user) return sendError(res, 404, "Utilisateur introuvable");
      return sendSuccess(res, 200, "Utilisateur mis à jour", { user });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new UserController();
