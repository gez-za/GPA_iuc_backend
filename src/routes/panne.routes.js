const express = require("express");
const router = express.Router();
const panneController = require("../Controllers/panne.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validatePanne, validateUpdatePanne } = require("../Middleware/validate.middleware");
const { panneUpload } = require("../Middleware/upload.middleware");

router.use(protect);

router.post("/", authorize("ADMIN", "CHAUFFEUR", "CHEF_CHAUFFEUR"), panneUpload.single('photo'), validatePanne, panneController.declare);
router.get("/", authorize("ADMIN", "CHEF_ATELIER", "TECHNICIEN", "DIRECTEUR", "CHAUFFEUR", "CHEF_CHAUFFEUR"), panneController.getAll);
router.get("/:id", panneController.getById);
router.put("/:id", authorize("ADMIN", "CHEF_ATELIER", "TECHNICIEN"), validateUpdatePanne, panneController.update);
router.patch("/:id/diagnostic", authorize("ADMIN", "CHEF_ATELIER", "TECHNICIEN"), validateUpdatePanne, panneController.diagnostic);

module.exports = router;
