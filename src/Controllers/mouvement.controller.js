const mouvementService = require("../Service/mouvement.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class MouvementController {
  async create(req, res) {
    try {
      const data = { ...req.body, operateur_id: req.user.uuid };
      const mouvement = await mouvementService.createMouvement(data);
      return sendSuccess(res, 201, "Mouvement de stock enregistré avec succès", { mouvement });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const result = await mouvementService.listMouvements(req.query);
      return sendSuccess(res, 200, "Historique des mouvements récupéré", result);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const mouvement = await mouvementService.getMouvement(req.params.id);
      return sendSuccess(res, 200, "Détails du mouvement", { mouvement });
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }
}

module.exports = new MouvementController();
