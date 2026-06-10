const depensesRepository = require("../Repositories/depenses.repository");

class DepensesService {
  async createDepense(data) {
    return await depensesRepository.create(data);
  }

  async listDepenses(params) {
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = {
      vehicule_id: params.vehicule_id,
      type_depense: params.type,
      date_debut: params.date_debut,
      date_fin: params.date_fin
    };

    const [items, total] = await Promise.all([
      depensesRepository.findAll({ limit, offset, ...filters }),
      depensesRepository.count(filters)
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

  async getGlobalStats() {
    return await depensesRepository.getStats();
  }
}

module.exports = new DepensesService();
