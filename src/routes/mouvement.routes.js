const express = require("express");
const router = express.Router();
const mouvementController = require("../Controllers/mouvement.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validateMouvement } = require("../Middleware/validate.middleware");

router.use(protect);

router.post("/", authorize("ADMIN", "CHEF_ATELIER", "TECHNICIEN"), validateMouvement, mouvementController.create);
router.get("/", mouvementController.getAll);
router.get("/:id", mouvementController.getById);

module.exports = router;
