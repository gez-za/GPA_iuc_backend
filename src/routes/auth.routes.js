const express = require("express");
const router = express.Router();
const authController = require("../Controllers/auth.controller");
const { protect } = require("../Middleware/auth.middleware");
const { 
  validateRegister, 
  validateLogin,
  validateForgotPassword,
  validateCheckEmail,
  validateResetPassword
} = require("../Middleware/validate.middleware");

/**
 * Routes d'authentification.
 */

// Public
router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.post("/forgot-password", validateForgotPassword, authController.forgotPassword);
router.post("/check-email", validateCheckEmail, authController.checkEmail);
router.post("/reset-password", validateResetPassword, authController.resetPassword);

// Privé
router.get("/me", protect, authController.getMe);

module.exports = router;
