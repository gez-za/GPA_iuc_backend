const express = require("express");
const router = express.Router();
const materielController = require("../Controllers/materiel.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validateMateriel } = require("../Middleware/validate.middleware");

router.use(protect);

router.post("/", authorize("ADMIN", "CHEF_ATELIER"), validateMateriel, materielController.create);
router.get("/", materielController.getAll);
router.get("/alerts", authorize("ADMIN", "CHEF_ATELIER", "DIRECTEUR"), materielController.getAlerts);
router.get("/:id", materielController.getById);
router.put("/:id", authorize("ADMIN", "CHEF_ATELIER"), validateMateriel, materielController.update);
router.delete("/:id", authorize("ADMIN"), materielController.delete);

module.exports = router;
