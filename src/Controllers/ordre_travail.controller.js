const otService = require("../Service/ordre_travail.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class OrdreTravailController {
  async create(req, res) {
    try {
      const data = { ...req.body, chef_atelier_id: req.user.uuid };
      const ot = await otService.createOT(data);
      return sendSuccess(res, 201, "Ordre de travail créé avec succès", { ot });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const ots = await otService.listOTs(req.query);
      return sendSuccess(res, 200, "Ordres de travail récupérés", { ots });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const ot = await otService.getOT(req.params.id);
      return sendSuccess(res, 200, "Détails de l'ordre de travail", { ot });
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async update(req, res) {
    try {
      const ot = await otService.updateOT(req.params.id, req.body);
      return sendSuccess(res, 200, "Ordre de travail mis à jour", { ot });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new OrdreTravailController();
