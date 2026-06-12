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

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
      .messages({
        "string.email": "Email invalide",
        "string.empty": "L'email est obligatoire."
      }),
});

const checkEmailSchema = Joi.object({
  email: Joi.string().email().required()
      .messages({
        "string.email": "Email invalide",
        "string.empty": "L'email est obligatoire."
      }),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required()
      .messages({
        "string.email": "Email invalide",
        "string.empty": "L'email est obligatoire."
      }),

  token: Joi.string().required()
      .messages({
        "string.empty": "Le token est obligatoire."
      }),

  password: Joi.string().min(6).required()
      .messages({
        "string.min": "Le mot de passe doit contenir au moins 6 caractères.",
        "string.empty": "Le mot de passe est obligatoire."
      }),

  confirmPassword: Joi.any().valid(Joi.ref("password")).required()
      .messages({
        "any.only": "Les mots de passe ne correspondent pas.",
        "any.required": "La confirmation du mot de passe est obligatoire."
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

const panneSchema = Joi.object({
    vehicule_id: Joi.string().uuid().required()
        .messages({ "string.guid": "ID véhicule invalide.", "any.required": "Le véhicule est obligatoire." }),
    description: Joi.string().min(10).required()
        .messages({ "string.min": "La description doit faire au moins 10 caractères." }),
    criticite: Joi.string().valid('MINEURE', 'MAJEURE', 'BLOQUANTE').default('MINEURE'),
    gps_latitude: Joi.number().optional().allow(null),
    gps_longitude: Joi.number().optional().allow(null),
    adresse_approx: Joi.string().optional().allow(null, ""),
});

const updatePanneSchema = Joi.object({
    statut: Joi.string().valid('DECLAREE', 'VALIDEE', 'EN_DIAGNOSTIC', 'EN_REPARATION', 'CLOTUREE').optional(),
    criticite: Joi.string().valid('MINEURE', 'MAJEURE', 'BLOQUANTE').optional(),
    description: Joi.string().min(10).optional(),
});

const demandeSchema = Joi.object({
    type_demande: Joi.string().valid('CARBURANT', 'PIECE', 'MAINTENANCE', 'AUTRE').required(),
    vehicule_id: Joi.string().uuid().required(),
    motif: Joi.string().min(5).required(),
    montant_estime: Joi.number().min(0).optional().default(0),
    priorite: Joi.string().valid('BASSE', 'MOYENNE', 'HAUTE', 'URGENTE').default('MOYENNE'),
    km_actuel: Joi.number().integer().min(0).optional(),
    numero_bon: Joi.string().max(50).optional().allow(null, ""),
    quantite_estimee: Joi.number().min(0).optional(),
    date_validite_bon: Joi.date().iso().optional(),
    details: Joi.object().optional().default({}),
});

const validateActionDemandeSchema = Joi.object({
    statut: Joi.string().valid(
      'VALIDEE_ATELIER', 'REJETEE_ATELIER', 
      'VALIDEE_DIRECTION', 'REJETEE_DIRECTION', 
      'BON_GENERE', 'DECAISSEE', 'TERMINEE'
    ).required(),
    numero_bon: Joi.string().max(50).optional(),
    quantite_accordee: Joi.number().min(0).optional(),
    date_emission_bon: Joi.date().iso().optional(),
    date_validite_bon: Joi.date().iso().optional(),
});

const depenseSchema = Joi.object({
    demande_id: Joi.string().uuid().optional().allow(null),
    vehicule_id: Joi.string().uuid().required(),
    type_depense: Joi.string().valid('CARBURANT', 'PIECE', 'MAINTENANCE', 'AUTRE').required(),
    montant_reel: Joi.number().positive().required(),
    description: Joi.string().min(5).required(),
    date_depense: Joi.date().iso().optional(),
});

const materielSchema = Joi.object({
    reference: Joi.string().min(2).max(50).required(),
    designation: Joi.string().min(2).max(255).required(),
    categorie: Joi.string().valid('PIECE_RECHANGE', 'CONSOMMABLE', 'OUTILLAGE', 'EPI').required(),
    unite: Joi.string().max(20).optional(),
    seuil_alerte: Joi.number().integer().min(0).optional(),
    prix_unitaire_xaf: Joi.number().min(0).optional(),
});

const mouvementSchema = Joi.object({
    materiel_id: Joi.string().uuid().required(),
    ot_id: Joi.string().uuid().optional().allow(null),
    type: Joi.string().valid('ENTREE', 'SORTIE', 'AJUSTEMENT').required(),
    quantite: Joi.number().integer().positive().required(),
    motif: Joi.string().max(255).optional().allow(null, ""),
});

const fournisseurSchema = Joi.object({
    nom: Joi.string().min(2).max(255).required(),
    contact_nom: Joi.string().max(100).optional().allow(null, ""),
    telephone: Joi.string().max(20).optional().allow(null, ""),
    email: Joi.string().email().optional().allow(null, ""),
    adresse: Joi.string().optional().allow(null, ""),
});

const catalogueSchema = Joi.object({
    materiel_id: Joi.string().uuid().required(),
    prix_achat_ht: Joi.number().min(0).optional(),
    delai_livraison_jours: Joi.number().integer().min(0).optional(),
});

module.exports = {
      validateRegister: validate(registerSchema),
      validateLogin: validate(loginSchema),
      validateForgotPassword: validate(forgotPasswordSchema),
      validateCheckEmail: validate(checkEmailSchema),
      validateResetPassword: validate(resetPasswordSchema),
      validateVehicle: validate(vehicleSchema),
      validatePanne: validate(panneSchema),
      validateUpdatePanne: validate(updatePanneSchema),
      validateDemande: validate(demandeSchema),
      validateActionDemande: validate(validateActionDemandeSchema),
      validateDepense: validate(depenseSchema),
      validateMateriel: validate(materielSchema),
      validateMouvement: validate(mouvementSchema),
      validateFournisseur: validate(fournisseurSchema),
      validateCatalogue: validate(catalogueSchema),
};