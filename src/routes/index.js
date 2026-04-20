/**
 * ============================================================
 * AutoPark IUC - Routes d'authentification
 * ============================================================
 * Définition des endpoints Auth avec validation et middleware.
 *
 * Préfixe : /api/v1/auth (configuré dans server.js)
 */

const express = require("express");
const router = express.Router();

const authController = require("../Controllers/auth.controller");
const { protect } = require("../Middleware/auth.middleware");
const {
    registerValidationRules,
    loginValidationRules,
    validate,
} = require("../Middleware/validate.middleware");

/**
 * @route   POST /api/v1/auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 * @body    { name, email, password, confirmPassword }
 */

router.post(
    "/register",
    registerValidationRules, // 1. Validation des données
    validate,                // 2. Vérification et rejet si invalide
    authController.register  // 3. Traitement
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Connexion via email/mot de passe
 * @access  Public
 * @body    { email, password }
 */
router.post(
    "/login",
    loginValidationRules,  // 1. Validation
    validate,              // 2. Vérification
    authController.login   // 3. Traitement
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Profil de l'utilisateur connecté
 * @access  Privé (nécessite token valide)
 * @header  Authorization: Bearer <jwt>
 */
router.get(
    "/me",
    protect,            // 1. Vérification token + injection req.user
    authController.getMe // 2. Retourne le profil
);

module.exports = router;
