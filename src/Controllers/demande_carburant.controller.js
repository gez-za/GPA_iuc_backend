const dcService = require("../Service/demande_carburant.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class DemandeCarburantController {
  async create(req, res) {
    try {
      const data = { ...req.body, user_id: req.user.uuid };
      const dc = await dcService.createDemande(data);
      return sendSuccess(res, 201, "Demande de carburant créée avec succès", { dc });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const demandes = await dcService.listDemandes(req.query);
      return sendSuccess(res, 200, "Demandes de carburant récupérées", { demandes });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const dc = await dcService.getDemande(req.params.id);
      return sendSuccess(res, 200, "Détails de la demande", { dc });
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async update(req, res) {
    try {
      const dc = await dcService.updateDemande(req.params.id, req.body);
      return sendSuccess(res, 200, "Demande mise à jour", { dc });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new DemandeCarburantController();
