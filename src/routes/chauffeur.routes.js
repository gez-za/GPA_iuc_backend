const express = require("express");
const router = express.Router();
const chauffeurController = require("../Controllers/chauffeur.controller");
const { protect } = require("../Middleware/auth.middleware");

router.use(protect);

router.get("/me", chauffeurController.getProfile);
router.get("/:userId", chauffeurController.getProfile);
router.put("/:userId", chauffeurController.updateProfile);

module.exports = router;
