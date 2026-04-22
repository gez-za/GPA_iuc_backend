const express = require("express");
const router = express.Router();

// Imports des contrôleurs et middlewares
const authController = require("../Controllers/auth.controller");
const profileController = require("../Controllers/profile.controller");
const { protect } = require("../Middleware/auth.middleware");
const upload = require("../Middleware/upload.middleware");
const {
    registerValidationRules,
    loginValidationRules,
    validate,
} = require("../Middleware/validate.middleware");

// Import de la fabrique de routes de ressources
const { createResourceRouter } = require("./resource.routes");

/**
 * ============================================================
 * ROUTES D'AUTHENTIFICATION
 * ============================================================
 */
router.post("/auth/register", registerValidationRules, validate, authController.register);
router.post("/auth/login", loginValidationRules, validate, authController.login);
router.get("/auth/me", protect, authController.getMe);

/**
 * ============================================================
 * ROUTES DE PROFIL
 * ============================================================
 */
router.get("/profile", protect, profileController.getProfile);
router.put("/profile", protect, upload.single('photo'), profileController.updateProfile);

/**
 * ============================================================
 * ROUTES DE RESSOURCES GÉNÉRIQUES
 * ============================================================
 */
router.use("/users", createResourceRouter("users"));
router.use("/profiles", createResourceRouter("profiles"));
router.use("/vehicules", createResourceRouter("vehicules"));
router.use("/pannes", createResourceRouter("pannes"));
router.use("/ordres_travail", createResourceRouter("ordres_travail"));
router.use("/demandes_carburant", createResourceRouter("demandes_carburant"));
router.use("/notifications", createResourceRouter("notifications"));
router.use("/techniciens", createResourceRouter("techniciens"));
router.use("/chauffeurs", createResourceRouter("chauffeurs"));

module.exports = router;
