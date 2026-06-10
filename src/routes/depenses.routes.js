const express = require("express");
const router = express.Router();
const depensesController = require("../Controllers/depenses.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validateDepense } = require("../Middleware/validate.middleware");
const { atelierUpload } = require("../Middleware/upload.middleware");

router.use(protect);

// Enregistrer une dépense (ADMIN, DIRECTEUR, CHEF_ATELIER)
router.post("/", 
  authorize("ADMIN", "DIRECTEUR", "CHEF_ATELIER"), 
  atelierUpload.single('justificatif'), 
  validateDepense, 
  depensesController.create
);

// Lister les dépenses
router.get("/", depensesController.getAll);

// Statistiques globales
router.get("/stats", 
  authorize("ADMIN", "DIRECTEUR"), 
  depensesController.getStats
);

module.exports = router;
