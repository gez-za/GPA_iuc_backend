const express = require("express");
const router = express.Router();

// Imports des contrôleurs et middlewares
const profileController = require("../Controllers/profile.controller");
const { protect } = require("../Middleware/auth.middleware");
const {profileUpload} = require("../Middleware/upload.middleware");

// Import des routes explicites (MVC)
const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const vehicleRoutes = require("./vehicle.routes");
const chauffeurRoutes = require("./chauffeur.routes");
const technicienRoutes = require("./technicien.routes");
const panneRoutes = require("./panne.routes");
const otRoutes = require("./ordre_travail.routes");
const demandesRoutes = require("./demandes.routes");
const depensesRoutes = require("./depenses.routes");
const materielRoutes = require("./materiel.routes");
const mouvementRoutes = require("./mouvement.routes");
const fournisseurRoutes = require("./fournisseur.routes");

/**
 * ============================================================
 * ROUTES D'AUTHENTIFICATION
 * ============================================================
 */
router.use("/auth", authRoutes);

/**
 * ============================================================
 * ROUTES DE PROFIL
 * ============================================================
 */
router.get("/profiles", protect, profileController.getProfile);
router.put("/profiles", protect, profileUpload.single('photo'), profileController.updateProfile);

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
router.use("/demandes", demandesRoutes);
router.use("/depenses", depensesRoutes);
router.use("/materiels", materielRoutes);
router.use("/mouvements_stock", mouvementRoutes);
router.use("/fournisseurs", fournisseurRoutes);

module.exports = router;
