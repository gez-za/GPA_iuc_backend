const fournisseurService = require("../Service/fournisseur.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class FournisseurController {
  async create(req, res) {
    try {
      const fournisseur = await fournisseurService.createFournisseur(req.body);
      return sendSuccess(res, 201, "Fournisseur créé avec succès", { fournisseur });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const result = await fournisseurService.listFournisseurs(req.query);
      return sendSuccess(res, 200, "Liste des fournisseurs récupérée", result);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getById(req, res) {
    try {
      const fournisseur = await fournisseurService.getFournisseur(req.params.id);
      return sendSuccess(res, 200, "Détails du fournisseur", { fournisseur });
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async update(req, res) {
    try {
      const fournisseur = await fournisseurService.updateFournisseur(req.params.id, req.body);
      return sendSuccess(res, 200, "Fournisseur mis à jour avec succès", { fournisseur });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async delete(req, res) {
    try {
      await fournisseurService.deleteFournisseur(req.params.id);
      return sendSuccess(res, 200, "Fournisseur supprimé avec succès");
    } catch (error) {
      return sendError(res, error.statusCode || 404, error.message);
    }
  }

  async addToCatalogue(req, res) {
    try {
      const data = { ...req.body, fournisseur_id: req.params.id };
      const entry = await fournisseurService.addMaterielToCatalogue(data);
      return sendSuccess(res, 201, "Matériel ajouté au catalogue du fournisseur", { entry });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getCatalogue(req, res) {
    try {
      const catalogue = await fournisseurService.getFournisseurCatalogue(req.params.id);
      return sendSuccess(res, 200, "Catalogue du fournisseur récupéré", { catalogue });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }
}

module.exports = new FournisseurController();
