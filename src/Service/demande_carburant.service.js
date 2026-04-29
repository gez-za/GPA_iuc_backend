const dcRepository = require("../Repositories/demande_carburant.repository");
const vehicleRepository = require("../Repositories/vehicle.repository");
const chauffeurRepository = require("../Repositories/chauffeur.repository");

class DemandeCarburantService {
  async createDemande(data) {
    // Vérifier si le véhicule existe
    const vehicule = await vehicleRepository.findById(data.vehicule_id);
    if (!vehicule) throw new Error("Véhicule introuvable.");

    // Vérifier si le chauffeur existe
    const chauffeur = await chauffeurRepository.findByUserId(data.user_id);
    if (!chauffeur) throw new Error("Profil chauffeur introuvable.");

    const payload = {
      ...data,
      chauffeur_id: chauffeur.id,
      km_actuel: vehicule.km_actuel // On prend le KM actuel du véhicule par défaut
    };

    return await dcRepository.create(payload);
  }

  async listDemandes(params) {
    const limit = parseInt(params.limit) || 20;
    const offset = parseInt(params.offset) || 0;
    return await dcRepository.findAll({ limit, offset, statut: params.statut });
  }

  async getDemande(id) {
    const dc = await dcRepository.findById(id);
    if (!dc) throw new Error("Demande de carburant introuvable.");
    return dc;
  }

  async updateDemande(id, data) {
    return await dcRepository.update(id, data);
  }
}

module.exports = new DemandeCarburantService();
