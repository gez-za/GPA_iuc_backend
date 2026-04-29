const express = require("express");
const router = express.Router();
const panneController = require("../Controllers/panne.controller");
const { protect } = require("../Middleware/auth.middleware");

router.use(protect);

router.post("/", panneController.declare);
router.get("/", panneController.getAll);
router.get("/:id", panneController.getById);
router.put("/:id", panneController.update);

module.exports = router;
