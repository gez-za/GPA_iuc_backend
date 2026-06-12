const panneService = require("../Service/panne.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class PanneController {
  async declare(req, res) {
    try {
      const photo_url = req.file ? `/uploads/pannes/${req.file.filename}` : null;
      const data = { ...req.body, declarant_id: req.user.uuid, photo_url };
      const panne = await panneService.declarePanne(data);
      return sendSuccess(res, 201, "Panne déclarée avec succès", { panne });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      // Si l'utilisateur est un chauffeur, il doit obligatoirement filtrer par véhicule
      if (req.user.role === 'CHAUFFEUR' && !req.query.vehicule_id) {
        return sendError(res, 403, "Accès refusé. Les chauffeurs doivent spécifier un véhicule.");
      }
      const pannes = await panneService.listPannes(req.query);
      return sendSuccess(res, 200, "Pannes récupérées", { pannes });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const panne = await panneService.getPanne(req.params.id);
      return sendSuccess(res, 200, "Détails de la panne", { panne });
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async update(req, res) {
    try {
      const panne = await panneService.updateStatut(req.params.id, req.body);
      return sendSuccess(res, 200, "Panne mise à jour", { panne });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async diagnostic(req, res) {
    try {
      const data = { ...req.body };
      if (!data.statut) data.statut = 'EN_DIAGNOSTIC';
      const panne = await panneService.updateStatut(req.params.id, data);
      return sendSuccess(res, 200, "Diagnostic enregistré avec succès", { panne });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new PanneController();
