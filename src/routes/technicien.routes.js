const express = require("express");
const router = express.Router();
const technicienController = require("../Controllers/technicien.controller");
const { protect } = require("../Middleware/auth.middleware");

router.use(protect);

router.get("/me", technicienController.getProfile);
router.get("/:userId", technicienController.getProfile);
router.put("/:userId", technicienController.updateProfile);

module.exports = router;
