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

  async processAction(id, data) {
    const demande = await this.getDemande(id);
    
    // Génération automatique du bon si validation direction ou génération bon demandée
    if (data.statut === 'VALIDEE_DIRECTION' || data.statut === 'BON_GENERE') {
      if (!data.numero_bon) {
        data.numero_bon = `BON-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      }
      if (!data.date_emission_bon) {
        data.date_emission_bon = new Date().toISOString();
      }
      if (!data.date_validite_bon) {
        const validite = new Date();
        validite.setDate(validite.getDate() + 7); // Valide 7 jours par défaut
        data.date_validite_bon = validite.toISOString();
      }
      if (!data.quantite_accordee && data.statut === 'VALIDEE_DIRECTION' && demande.quantite_estimee) {
        data.quantite_accordee = demande.quantite_estimee;
      }
    }

    return await demandesRepository.update(id, data);
  }

  async updateDemande(id, data) {
    return await demandesRepository.update(id, data);
  }
}

module.exports = new DemandesService();
