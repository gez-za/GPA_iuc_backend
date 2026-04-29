const express = require("express");
const router = express.Router();

// Imports des contrôleurs et middlewares
const authController = require("../Controllers/auth.controller");
const profileController = require("../Controllers/profile.controller");
const { protect } = require("../Middleware/auth.middleware");
const {profileUpload} = require("../Middleware/upload.middleware");
const {
    registerValidationRules,
    loginValidationRules,
    validate, validateRegister, validateLogin,
} = require("../Middleware/validate.middleware");

// Import des routes explicites (MVC)
const userRoutes = require("./user.routes");
const vehicleRoutes = require("./vehicle.routes");
const chauffeurRoutes = require("./chauffeur.routes");
const technicienRoutes = require("./technicien.routes");
const panneRoutes = require("./panne.routes");
const otRoutes = require("./ordre_travail.routes");
const carburantRoutes = require("./demande_carburant.routes");

/**
 * ============================================================
 * ROUTES D'AUTHENTIFICATION
 * ============================================================
 */
router.post("/auth/register", validateRegister, authController.register);
router.post("/auth/login", validateLogin, authController.login);
router.get("/auth/me", protect, authController.getMe);

/**
 * ============================================================
 * ROUTES DE PROFIL
 * ============================================================
 */
router.get("/profile", protect, profileController.getProfile);
router.put("/profile", protect, profileUpload.single('photo'), profileController.updateProfile);

/**
 * ============================================================
 * ROUTES DE RESSOURCES (MVC)
 * ============================================================
 */
router.use("/users", userRoutes);
router.use("/vehicles", vehicleRoutes);
router.use("/chauffeurs", chauffeurRoutes);
router.use("/techniciens", technicienRoutes);
router.use("/pannes", panneRoutes);
router.use("/ordres_travail", otRoutes);
router.use("/demandes_carburant", carburantRoutes);

module.exports = router;
