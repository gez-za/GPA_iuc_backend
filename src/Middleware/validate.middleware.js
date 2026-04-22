/**
 * ============================================================
 * fleet_iuc IUC - Validators (express-validator)
 * ============================================================
 * Règles de validation pour les endpoints d'authentification.
 * Centralisé pour faciliter la maintenance.
 */

const { body, validationResult } = require("express-validator");
const { sendError } = require("../Utils/apiResponse");

/**
 * Middleware : vérifie les erreurs de validation et retourne une réponse 400.
 * À ajouter après chaque tableau de règles de validation.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return sendError(res, 400, "Données invalides.", formattedErrors);
  }
  next();
};

/**
 * Règles de validation pour l'inscription.
 * ⚠️ Note : le rôle n'est PAS dans le corps de la requête.
 */
const registerValidationRules = [
  body("name")
      .trim()
      .notEmpty()
      .withMessage("Le nom est obligatoire.")
      .isLength({ min: 2, max: 100 })
      .withMessage("Le nom doit contenir entre 2 et 100 caractères."),

  body("email")
      .trim()
      .notEmpty()
      .withMessage("L'email est obligatoire.")
      .isEmail()
      .withMessage("L'adresse email est invalide.")
      .normalizeEmail(),

  body("password")
      .notEmpty()
      .withMessage("Le mot de passe est obligatoire.")
      .isLength({ min: 6 })
      .withMessage("Le mot de passe doit contenir au moins 6 caractères.")
      .matches(/[A-Z]/)
      .withMessage("Le mot de passe doit contenir au moins une majuscule.")
      .matches(/[0-9]/)
      .withMessage("Le mot de passe doit contenir au moins un chiffre."),

  body("confirmPassword")
      .notEmpty()
      .withMessage("La confirmation du mot de passe est obligatoire.")
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error("Les mots de passe ne correspondent pas.");
        }
        return true;
      }),
];

/**
 * Règles de validation pour la connexion.
 */
const loginValidationRules = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("L'email est obligatoire.")
    .isEmail()
    .withMessage("L'adresse email est invalide.")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Le mot de passe est obligatoire.")
    .isString()
    .withMessage("Format de mot de passe invalide."),
];

module.exports = {
  validate,
  registerValidationRules,
  loginValidationRules,
};
