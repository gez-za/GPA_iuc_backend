const techniciensService = require("../Service/techniciens.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class TechnicienController {
  async getProfile(req, res) {
    try {
      const technicien = await techniciensService.getTechnicienByUserId(req.params.userId || req.user.uuid);
      if (!technicien) return sendError(res, 404, "Données technicien introuvables");
      return sendSuccess(res, 200, "Données technicien récupérées", { technicien });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.params.userId || req.user.uuid;
      const technicien = await techniciensService.upsertTechnicien(userId, req.body);
      return sendSuccess(res, 200, "Profil technicien mis à jour", { technicien });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new TechnicienController();
