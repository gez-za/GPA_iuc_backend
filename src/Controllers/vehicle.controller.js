const vehicleService = require("../Service/vehicle.service");
const { sendSuccess } = require("../Utils/apiResponse");

/**
 * Contrôleur pour les véhicules.
 */
class VehicleController {
  async create(req, res, next) {
    try {
      const vehicleData = req.body;
      
      if (req.file) {
        vehicleData.image = `/uploads/vehicles/${req.file.filename}`;
      }

      const vehicle = await vehicleService.createVehicle(vehicleData);
      return sendSuccess(res, 201, "Véhicule créé avec succès.", { vehicle });
    } catch (err) {
      next(err);
    }
  }

  async getAll(req, res, next) {
    try {
      const result = await vehicleService.listVehicles(req.query);
      return sendSuccess(res, 200, "Liste des véhicules récupérée.", result);
    } catch (err) {
      next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const vehicle = await vehicleService.getVehicle(req.params.id);
      return sendSuccess(res, 200, "Détails du véhicule récupérés.", { vehicle });
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const vehicleData = req.body;

      if (req.file) {
        vehicleData.image = `/uploads/vehicles/${req.file.filename}`;
      }

      const vehicle = await vehicleService.updateVehicle(req.params.id, vehicleData);
      return sendSuccess(res, 200, "Véhicule mis à jour avec succès.", { vehicle });
    } catch (err) {
      next(err);
    }
  }

  async delete(req, res, next) {
    try {
      await vehicleService.deleteVehicle(req.params.id);
      return sendSuccess(res, 200, "Véhicule supprimé avec succès.");
    } catch (err) {
      next(err);
    }
  }

  async affecterChauffeur(req, res, next) {
    try {
      const { chauffeur_id } = req.body;
      const { id } = req.params;
      await vehicleService.assignChauffeur(id, chauffeur_id);
      return sendSuccess(res, 200, "Chauffeur affecté avec succès.");
    } catch (err) {
      next(err);
    }
  }

  async getAffectations(req, res, next) {
    try {
      const { id } = req.params;
      const affectations = await vehicleService.getVehicleAffectations(id);
      return sendSuccess(res, 200, "Historique des affectations récupéré.", { affectations });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new VehicleController();
