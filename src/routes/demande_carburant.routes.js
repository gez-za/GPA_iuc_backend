const express = require("express");
const router = express.Router();
const dcController = require("../Controllers/demande_carburant.controller");
const { protect } = require("../Middleware/auth.middleware");

router.use(protect);

router.post("/", dcController.create);
router.get("/", dcController.getAll);
router.get("/:id", dcController.getById);
router.put("/:id", dcController.update);

module.exports = router;
