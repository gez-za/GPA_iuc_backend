const fournisseurRepository = require("../Repositories/fournisseur.repository");
const materielRepository = require("../Repositories/materiel.repository");

class FournisseurService {
  async createFournisseur(data) {
    return await fournisseurRepository.create(data);
  }

  async listFournisseurs(queryParams) {
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = {
      search: queryParams.search
    };

    const [items, total] = await Promise.all([
      fournisseurRepository.findAll({ limit, offset, ...filters }),
      fournisseurRepository.count(filters)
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

  async getFournisseur(id) {
    const fournisseur = await fournisseurRepository.findById(id);
    if (!fournisseur) {
      const error = new Error("Fournisseur introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return fournisseur;
  }

  async updateFournisseur(id, data) {
    await this.getFournisseur(id);
    return await fournisseurRepository.update(id, data);
  }

  async deleteFournisseur(id) {
    const deleted = await fournisseurRepository.delete(id);
    if (!deleted) {
      const error = new Error("Fournisseur introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }

  async addMaterielToCatalogue(data) {
    const materiel = await materielRepository.findById(data.materiel_id);
    if (!materiel) {
        const error = new Error("Matériel introuvable.");
        error.statusCode = 404;
        throw error;
    }
    await this.getFournisseur(data.fournisseur_id);
    return await fournisseurRepository.addToCatalogue(data);
  }

  async getFournisseurCatalogue(fournisseur_id) {
    await this.getFournisseur(fournisseur_id);
    return await fournisseurRepository.getCatalogue(fournisseur_id);
  }
}

module.exports = new FournisseurService();
