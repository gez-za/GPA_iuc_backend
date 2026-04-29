const Joi = require("joi");
const { sendError } = require("../Utils/apiResponse");

/**
 * Middleware générique de validation Joi
 */
const validate = (schema) => (req, res, next) => {
  const options = {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  };

  const { error, value } = schema.validate(req.body, options);

  if (error) {
    const formattedErrors = error.details.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));

    return sendError(res, 400, "Données invalides.", formattedErrors);
  }

  req.body = value;
  next();
};

const registerSchema = Joi.object({
  nom: Joi.string().min(2).max(100).required()
      .messages({
        "string.empty": "Le nom est obligatoire.",
        "string.min": "Le nom doit contenir au moins 2 caractères."
      }),

  prenom: Joi.string().min(2).max(100).required()
      .messages({
        "string.empty": "Le prénom est obligatoire."
      }),

  email: Joi.string().email().required()
      .messages({
        "string.email": "Email invalide",
        "string.empty": "L'email est obligatoire."
      }),

  password: Joi.string().min(6).required()
      .messages({
        "string.min": "Le mot de passe doit contenir au moins 6 caractères."
      }),

  confirmPassword: Joi.any().valid(Joi.ref("password")).required()
      .messages({
        "any.only": "Les mots de passe ne correspondent pas."
      }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required()
      .messages({
        "string.email": "Email invalide",
        "string.empty": "L'email est obligatoire."
      }),

  password: Joi.string().required()
      .messages({
        "string.empty": "Le mot de passe est obligatoire."
      }),
});

const vehicleSchema = Joi.object({
  marque: Joi.string().min(2).max(100).required(),
  modele: Joi.string().min(1).max(100).required(),

  immatriculation: Joi.string().min(3).max(50).required()
      .messages({
        "string.empty": "L'immatriculation est obligatoire."
      }),

  categorie: Joi.string().valid(
      "SCOLAIRE",
      "SERVICE",
      "MISSION",
      "UTILITAIRE"
  ).required(),

  statut: Joi.string().valid(
      "DISPONIBLE",
      "EN_MISSION",
      "EN_PANNE",
      "EN_ATELIER",
      "HORS_SERVICE"
  ).optional(),

  km_actuel: Joi.number().integer().min(0).required(),

  annee: Joi.number().integer().min(1990).max(new Date().getFullYear()).required(),

  numero_chassis: Joi.string().optional().allow(null, ""),
});

module.exports = {
      validateRegister: validate(registerSchema),
      validateLogin: validate(loginSchema),
      validateVehicle: validate(vehicleSchema),
};