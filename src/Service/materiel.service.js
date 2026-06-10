const materielRepository = require("../Repositories/materiel.repository");

class MaterielService {
  async createMateriel(data) {
    const existing = await materielRepository.findByReference(data.reference);
    if (existing) {
      const error = new Error("Un matériel avec cette référence existe déjà.");
      error.statusCode = 409;
      throw error;
    }
    return await materielRepository.create(data);
  }

  async listMateriels(queryParams) {
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = {
      categorie: queryParams.categorie,
      search: queryParams.search
    };

    const [items, total] = await Promise.all([
      materielRepository.findAll({ limit, offset, ...filters }),
      materielRepository.count(filters)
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

  async getMateriel(id) {
    const materiel = await materielRepository.findById(id);
    if (!materiel) {
      const error = new Error("Matériel introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return materiel;
  }

  async updateMateriel(id, data) {
    await this.getMateriel(id);
    return await materielRepository.update(id, data);
  }

  async deleteMateriel(id) {
    const deleted = await materielRepository.delete(id);
    if (!deleted) {
      const error = new Error("Matériel introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }

  async getStockAlerts() {
    return await materielRepository.getAlerts();
  }
}

module.exports = new MaterielService();
