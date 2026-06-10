const demandesRepository = require("../Repositories/demandes.repository");

class DemandesService {
  async createDemande(data) {
    return await demandesRepository.create(data);
  }

  async listDemandes(params) {
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = {
      type_demande: params.type,
      statut: params.statut,
      vehicule_id: params.vehicule_id
    };

    const [items, total] = await Promise.all([
      demandesRepository.findAll({ limit, offset, ...filters }),
      demandesRepository.count(filters)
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

  async getDemande(id) {
    const demande = await demandesRepository.findById(id);
    if (!demande) {
      const error = new Error("Demande introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return demande;
  }

  async processAction(id, { statut, validateur_id }) {
    await this.getDemande(id);
    return await demandesRepository.update(id, { statut, validateur_id });
  }

  async updateDemande(id, data) {
    return await demandesRepository.update(id, data);
  }
}

module.exports = new DemandesService();
