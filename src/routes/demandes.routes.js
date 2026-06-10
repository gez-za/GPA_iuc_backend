const express = require("express");
const router = express.Router();
const demandesController = require("../Controllers/demandes.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validateDemande, validateActionDemande } = require("../Middleware/validate.middleware");
const { atelierUpload } = require("../Middleware/upload.middleware");

router.use(protect);

// Créer une demande (CHAUFFEUR, TECHNICIEN, CHEF_ATELIER, ADMIN)
router.post("/", 
  authorize("CHAUFFEUR", "TECHNICIEN", "CHEF_ATELIER", "ADMIN"), 
  atelierUpload.single('piece_jointe'), 
  validateDemande, 
  demandesController.create
);

// Lister les demandes
router.get("/", demandesController.getAll);

// Détails
router.get("/:id", demandesController.getById);

// Validation administrative (CHEF_ATELIER, ADMIN, DIRECTEUR)
router.patch("/:id/validation", 
  authorize("CHEF_ATELIER", "ADMIN", "DIRECTEUR"), 
  validateActionDemande, 
  demandesController.validateAction
);

// Mise à jour (Demandeur, Admin)
router.put("/:id", demandesController.update);

module.exports = router;
