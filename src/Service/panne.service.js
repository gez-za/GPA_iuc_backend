const panneRepository = require("../Repositories/panne.repository");
const vehicleRepository = require("../Repositories/vehicle.repository");

class PanneService {
  async declarePanne(data) {
    const vehicule = await vehicleRepository.findById(data.vehicule_id);
    if (!vehicule) {
      const error = new Error("Véhicule introuvable.");
      error.statusCode = 404;
      throw error;
    }

    // Si la panne est bloquante, on peut changer le statut du véhicule
    if (data.criticite === 'BLOQUANTE') {
      await vehicleRepository.update(data.vehicule_id, { statut: 'EN_PANNE' });
    }

    return await panneRepository.create(data);
  }

  async listPannes(params) {
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = { statut: params.statut, vehicule_id: params.vehicule_id };

    const [items, total] = await Promise.all([
      panneRepository.findAll({ limit, offset, ...filters }),
      panneRepository.count(filters)
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getPanne(id) {
    const panne = await panneRepository.findById(id);
    if (!panne) {
      const error = new Error("Panne introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return panne;
  }

  async updateStatut(id, data) {
    return await panneRepository.update(id, data);
  }
}

module.exports = new PanneService();
