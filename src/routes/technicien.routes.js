const express = require("express");
const router = express.Router();
const technicienController = require("../Controllers/technicien.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");

router.use(protect);

router.get("/me", technicienController.getProfile);
router.get("/:userId", authorize("ADMIN", "DIRECTEUR", "CHEF_ATELIER"), technicienController.getProfile);
router.put("/:userId", authorize("ADMIN"), technicienController.updateProfile);

module.exports = router;
