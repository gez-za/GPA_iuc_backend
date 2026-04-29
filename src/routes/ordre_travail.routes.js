const express = require("express");
const router = express.Router();
const otController = require("../Controllers/ordre_travail.controller");
const { protect, authorize} = require("../Middleware/auth.middleware");
const { requireRole} = require("../Middleware/role.middleware");

router.use(protect);

router.post("/", authorize("ADMIN", "CHEF_ATELIER"), otController.create);
router.get("/", otController.getAll);
router.get("/:id", otController.getById);
router.put("/:id", authorize("ADMIN", "CHEF_ATELIER", "TECHNICIEN"), otController.update);

module.exports = router;
