const otRepository = require("../Repositories/ordre_travail.repository");
const panneRepository = require("../Repositories/panne.repository");

class OrdreTravailService {
  async createOT(data) {
    const panne = await panneRepository.findById(data.panne_id);
    if (!panne) {
      const error = new Error("Panne introuvable.");
      error.statusCode = 404;
      throw error;
    }

    // On passe la panne en 'VALIDEE' lors de la création de l'OT
    await panneRepository.update(data.panne_id, { statut: 'VALIDEE' });

    return await otRepository.create(data);
  }

  async listOTs(params) {
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = { statut: params.statut };

    const [items, total] = await Promise.all([
      otRepository.findAll({ limit, offset, ...filters }),
      otRepository.count(filters)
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

  async getOT(id) {
    const ot = await otRepository.findById(id);
    if (!ot) {
      const error = new Error("Ordre de travail introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return ot;
  }

  async updateOT(id, data) {
    const ot = await otRepository.update(id, data);
    
    // Si l'OT est clôturé, on clôture aussi la panne
    if (data.statut === 'CLOTURE') {
      await panneRepository.update(ot.panne_id, { statut: 'CLOTUREE' });
    }
    
    return ot;
  }
}

module.exports = new OrdreTravailService();
