const express = require("express");
const router = express.Router();
const authController = require("../Controllers/auth.controller");
const { protect } = require("../Middleware/auth.middleware");
const { 
  validateRegister, 
  validateLogin 
} = require("../Middleware/validate.middleware");

/**
 * Routes d'authentification.
 */

// Public
router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);

// Privé
router.get("/me", protect, authController.getMe);

module.exports = router;
