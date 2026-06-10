const express = require("express");
const router = express.Router();
const chauffeurController = require("../Controllers/chauffeur.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");

router.use(protect);

router.get("/me", chauffeurController.getProfile);
router.get("/:userId", authorize("ADMIN", "DIRECTEUR", "CHEF_ATELIER", "CHEF_CHAUFFEUR"), chauffeurController.getProfile);
router.put("/:userId", authorize("ADMIN"), chauffeurController.updateProfile);

module.exports = router;
