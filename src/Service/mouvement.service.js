const mouvementRepository = require("../Repositories/mouvement.repository");
const materielRepository = require("../Repositories/materiel.repository");

class MouvementService {
  async createMouvement(data) {
    const materiel = await materielRepository.findById(data.materiel_id);
    if (!materiel) {
      const error = new Error("Matériel introuvable.");
      error.statusCode = 404;
      throw error;
    }

    // Note: Le trigger SQL gère la mise à jour du stock et la vérification du stock suffisant.
    // Mais on peut attraper l'erreur ici pour donner un message plus clair.
    try {
      return await mouvementRepository.create(data);
    } catch (error) {
      if (error.message.includes('Stock insuffisant')) {
        error.statusCode = 400;
      }
      throw error;
    }
  }

  async listMouvements(queryParams) {
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 20;
    const offset = (page - 1) * limit;

    const filters = {
      materiel_id: queryParams.materiel_id,
      type: queryParams.type
    };

    const [items, total] = await Promise.all([
      mouvementRepository.findAll({ limit, offset, ...filters }),
      mouvementRepository.count(filters)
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

  async getMouvement(id) {
    const mouvement = await mouvementRepository.findById(id);
    if (!mouvement) {
      const error = new Error("Mouvement introuvable.");
      error.statusCode = 404;
      throw error;
    }
    return mouvement;
  }
}

module.exports = new MouvementService();
