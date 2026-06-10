const techniciensService = require("../Service/techniciens.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class TechnicienController {
  async getProfile(req, res, next) {
    try {
      const technicien = await techniciensService.getTechnicienByUserId(req.params.userId || req.user.uuid);
      if (!technicien) return sendError(res, 404, "Données technicien introuvables");
      return sendSuccess(res, 200, "Données technicien récupérées", { technicien });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const userId = req.params.userId || req.user.uuid;
      const technicien = await techniciensService.upsertTechnicien(userId, req.body);
      return sendSuccess(res, 200, "Profil technicien mis à jour", { technicien });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TechnicienController();
