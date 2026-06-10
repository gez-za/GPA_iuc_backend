const depensesService = require("../Service/depenses.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");

class DepensesController {
  async create(req, res) {
    try {
      const justificatif_url = req.file ? `/uploads/atelier/${req.file.filename}` : null;
      const data = { ...req.body, created_by: req.user.uuid, justificatif_url };
      const depense = await depensesService.createDepense(data);
      return sendSuccess(res, 201, "Dépense enregistrée avec succès", { depense });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  }

  async getAll(req, res) {
    try {
      const result = await depensesService.listDepenses(req.query);
      return sendSuccess(res, 200, "Dépenses récupérées", result);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  async getStats(req, res) {
    try {
      const stats = await depensesService.getGlobalStats();
      return sendSuccess(res, 200, "Statistiques récupérées", { stats });
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = new DepensesController();
