const chauffeursService = require("../Service/chauffeurs.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class ChauffeurController {
  async getProfile(req, res) {
    try {
      const chauffeur = await chauffeursService.getChauffeurByUserId(req.params.userId || req.user.uuid);
      if (!chauffeur) return sendError(res, 404, "Données chauffeur introuvables");
      return sendSuccess(res, 200, "Données chauffeur récupérées", { chauffeur });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.params.userId || req.user.uuid;
      const chauffeur = await chauffeursService.upsertChauffeur(userId, req.body);
      return sendSuccess(res, 200, "Profil chauffeur mis à jour", { chauffeur });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new ChauffeurController();
