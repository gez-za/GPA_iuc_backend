const express = require("express");
const router = express.Router();
const fournisseurController = require("../Controllers/fournisseur.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validateFournisseur, validateCatalogue } = require("../Middleware/validate.middleware");

router.use(protect);

router.post("/", authorize("ADMIN", "CHEF_ATELIER"), validateFournisseur, fournisseurController.create);
router.get("/", fournisseurController.getAll);
router.get("/:id", fournisseurController.getById);
router.put("/:id", authorize("ADMIN", "CHEF_ATELIER"), validateFournisseur, fournisseurController.update);
router.delete("/:id", authorize("ADMIN"), fournisseurController.delete);

// Catalogue
router.post("/:id/catalogue", authorize("ADMIN", "CHEF_ATELIER"), validateCatalogue, fournisseurController.addToCatalogue);
router.get("/:id/catalogue", fournisseurController.getCatalogue);

module.exports = router;
