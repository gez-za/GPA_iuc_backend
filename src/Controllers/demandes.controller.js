const demandesService = require("../Service/demandes.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class DemandesController {
  async create(req, res) {
    try {
      const piece_jointe_url = req.file ? `/uploads/atelier/${req.file.filename}` : null;
      
      // Conversion des détails JSON si envoyés en string (multipart)
      let details = req.body.details;
      if (typeof details === 'string') {
          try { details = JSON.parse(details); } catch (e) {}
      }

      const data = { 
          ...req.body, 
          details,
          demandeur_id: req.user.uuid, 
          piece_jointe_url 
      };
      
      const demande = await demandesService.createDemande(data);
      return sendSuccess(res, 201, "Demande créée avec succès", { demande });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const result = await demandesService.listDemandes(req.query);
      return sendSuccess(res, 200, "Demandes récupérées", result);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const demande = await demandesService.getDemande(req.params.id);
      return sendSuccess(res, 200, "Détails de la demande", { demande });
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async validateAction(req, res) {
    try {
      const { statut, numero_bon, quantite_accordee, date_emission_bon, date_validite_bon } = req.body;
      const demande = await demandesService.processAction(req.params.id, { 
        statut, 
        validateur_id: req.user.uuid,
        numero_bon,
        quantite_accordee,
        date_emission_bon,
        date_validite_bon
      });
      return sendSuccess(res, 200, `Demande mise à jour vers : ${statut}`, { demande });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async update(req, res) {
    try {
      const demande = await demandesService.updateDemande(req.params.id, req.body);
      return sendSuccess(res, 200, "Demande mise à jour", { demande });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new DemandesController();
