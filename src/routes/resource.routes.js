const express = require("express");
const entityService = require("../Service/entity.service");
const { sendSuccess, sendError } = require("../Utils/apiResponse");
const { verifyFirebaseToken } = require("../Middleware/auth.middleware");

const createResourceRouter = (entityName) => {
  const router = express.Router();

  router.use(verifyFirebaseToken);

  router.get("/", async (req, res) => {
    try {
      const items = await entityService.list(entityName);
      return sendSuccess(res, 200, "Données récupérées avec succès.", { items });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  });

  router.get("/:id", async (req, res) => {
    try {
      const item = await entityService.getById(entityName, req.params.id);
      if (!item) {
        return sendError(res, 404, "Ressource introuvable.");
      }
      return sendSuccess(res, 200, "Donnée récupérée avec succès.", { item });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  });

  router.post("/", async (req, res) => {
    try {
      const item = await entityService.create(entityName, req.body);
      return sendSuccess(res, 201, "Ressource créée avec succès.", { item });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  });

  router.put("/:id", async (req, res) => {
    try {
      const item = await entityService.updateById(entityName, req.params.id, req.body);
      if (!item) {
        return sendError(res, 404, "Ressource introuvable.");
      }
      return sendSuccess(res, 200, "Ressource mise à jour avec succès.", { item });
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  });

  router.delete("/:id", async (req, res) => {
    try {
      const deleted = await entityService.deleteById(entityName, req.params.id);
      if (!deleted) {
        return sendError(res, 404, "Ressource introuvable.");
      }
      return sendSuccess(res, 200, "Ressource supprimée avec succès.");
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message);
    }
  });

  return router;
};

module.exports = { createResourceRouter };
