const usersService = require("../Service/users.service");
const authService = require("../Service/auth.service");
const chauffeurRepository = require("../Repositories/chauffeur.repository");
const technicienRepository = require("../Repositories/technicien.repository");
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

  async createUser(req, res) {
    try {
      // 1. On utilise le service d'authentification pour créer l'utilisateur de base et son profil
      // Le mot de passe sera automatiquement hashé par authService.registerUser
      const { user } = await authService.registerUser(req.body);

      // 2. Si c'est un chauffeur ou chef chauffeur, on enregistre son numéro de permis
      if (user.role === 'CHAUFFEUR' || user.role === 'CHEF_CHAUFFEUR') {
        if (req.body.numero_permis) {
          await chauffeurRepository.upsert(user.uuid, {
            numero_permis: req.body.numero_permis,
            categorie_permis: req.body.categorie_permis || 'B',
            date_expiration_permis: req.body.date_expiration_permis || new Date(Date.now() + 365*24*60*60*1000), // +1 an par défaut si absent
            statut: 'DISPONIBLE'
          });
        }
      }

      // 3. Si c'est un technicien, on enregistre son matricule
      if (user.role === 'TECHNICIEN') {
        if (req.body.matricule || req.body.specialite) {
          await technicienRepository.upsert(user.uuid, {
            matricule: req.body.matricule,
            specialite: req.body.specialite
          });
        }
      }

      return sendSuccess(res, 201, "Utilisateur créé avec succès", { user });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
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
