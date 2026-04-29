const express = require("express");
const router = express.Router();
const userController = require("../Controllers/user.controller");
const { protect, authorize} = require("../Middleware/auth.middleware");

router.use(protect);

router.get("/", authorize("ADMIN", "DIRECTEUR", "CHEF_ATELIER"), userController.getAllUsers);
router.get("/:id", userController.getUserById);
router.put("/:id", authorize("ADMIN"), userController.updateUser);

module.exports = router;
