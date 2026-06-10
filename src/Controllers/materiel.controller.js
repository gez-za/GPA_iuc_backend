const materielService = require("../Service/materiel.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class MaterielController {
  async create(req, res) {
    try {
      const materiel = await materielService.createMateriel(req.body);
      return sendSuccess(res, 201, "Matériel créé avec succès", { materiel });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const result = await materielService.listMateriels(req.query);
      return sendSuccess(res, 200, "Liste des matériels récupérée", result);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const materiel = await materielService.getMateriel(req.params.id);
      return sendSuccess(res, 200, "Détails du matériel", { materiel });
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async update(req, res) {
    try {
      const materiel = await materielService.updateMateriel(req.params.id, req.body);
      return sendSuccess(res, 200, "Matériel mis à jour avec succès", { materiel });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async delete(req, res) {
    try {
      await materielService.deleteMateriel(req.params.id);
      return sendSuccess(res, 200, "Matériel supprimé avec succès");
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async getAlerts(req, res) {
    try {
      const alerts = await materielService.getStockAlerts();
      return sendSuccess(res, 200, "Alertes de stock récupérées", { alerts });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new MaterielController();
