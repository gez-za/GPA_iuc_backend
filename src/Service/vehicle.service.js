const vehicleRepository = require("../Repositories/vehicle.repository");
const chauffeurRepository = require("../Repositories/chauffeur.repository");
const userRepository = require("../Repositories/user.repository");

/**
 * Service pour la gestion des véhicules.
 */
class VehicleService {
  async createVehicle(data) {
    const { chauffeur_id, ...vehicleData } = data;

    const existing = await vehicleRepository.findByImmatriculation(vehicleData.immatriculation);
    if (existing) {
      const error = new Error("Un véhicule avec cette immatriculation existe déjà.");
      error.statusCode = 409;
      throw error;
    }

    const vehicle = await vehicleRepository.create(vehicleData);

    if (chauffeur_id) {
      await this.assignChauffeur(vehicle.id, chauffeur_id);
    }

    return await this.getVehicle(vehicle.id);
  }

  async listVehicles(queryParams) {
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 10;
    const offset = (page - 1) * limit;
    
    const filters = {};
    if (queryParams.categorie) filters.categorie = queryParams.categorie;
    if (queryParams.statut) filters.statut = queryParams.statut;

    const [items, total] = await Promise.all([
      vehicleRepository.findAll({
        limit,
        offset,
        search: queryParams.search || "",
        filters,
        sortBy: queryParams.sortBy || "created_at",
        sortOrder: queryParams.sortOrder || "DESC"
      }),
      vehicleRepository.count({ search: queryParams.search || "", filters })
    ]);

    return {
      items,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    };
  }

  async getVehicle(id) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) {
      const error = new Error("Véhicule introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return vehicle;
  }

  async updateVehicle(id, data) {
    const { chauffeur_id, ...vehicleData } = data;
    
    const currentVehicle = await this.getVehicle(id);

    if (vehicleData.immatriculation) {
      const existing = await vehicleRepository.findByImmatriculation(vehicleData.immatriculation);
      if (existing && existing.id !== id) {
        const error = new Error("Cette immatriculation est déjà utilisée.");
        error.statusCode = 409;
        throw error;
      }
    }

    await vehicleRepository.update(id, vehicleData);

    if (chauffeur_id && chauffeur_id !== currentVehicle.chauffeur_id) {
      await this.assignChauffeur(id, chauffeur_id);
    }

    return await this.getVehicle(id);
  }

  async deleteVehicle(id) {
    const deleted = await vehicleRepository.delete(id);
    if (!deleted) {
      const error = new Error("Véhicule introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }

  async assignChauffeur(vehiculeId, idProvided) {
    let finalChauffeurId = null;

    // 1. Est-ce que c'est un user_id qui a déjà un record chauffeur ?
    const chauffeurByUser = await chauffeurRepository.findByUserId(idProvided);
    if (chauffeurByUser) {
      finalChauffeurId = chauffeurByUser.id;
    } else {
      // 2. Est-ce que c'est déjà un chauffeur_id valide ?
      const chauffeurById = await chauffeurRepository.findById(idProvided);
      if (chauffeurById) {
        finalChauffeurId = chauffeurById.id;
      } else {
        // 3. Est-ce que c'est un user_id dont le record chauffeur est MANQUANT ?
        const user = await userRepository.findById(idProvided);
        if (user && (user.role === 'CHAUFFEUR' || user.role === 'CHEF_CHAUFFEUR')) {
          // On crée le record manquant à la volée
          const newChauffeur = await chauffeurRepository.upsert(idProvided, {
            statut: 'DISPONIBLE'
          });
          finalChauffeurId = newChauffeur.id;
        }
      }
    }

    if (!finalChauffeurId) {
      const error = new Error("Le chauffeur spécifié est introuvable ou n'a pas le bon rôle.");
      error.statusCode = 404;
      throw error;
    }
    
    return await vehicleRepository.assignChauffeur(vehiculeId, finalChauffeurId);
  }

  async getVehicleAffectations(vehiculeId) {
    return await vehicleRepository.getAffectationsHistory(vehiculeId);
  }
}

module.exports = new VehicleService();
