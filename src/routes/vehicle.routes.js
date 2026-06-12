const express = require("express");
const router = express.Router();
const vehicleController = require("../Controllers/vehicle.controller");
const { protect, authorize } = require("../Middleware/auth.middleware");
const { validateVehicle } = require("../Middleware/validate.middleware");
const { vehicleUpload } = require("../Middleware/upload.middleware");

/**
 * Routes pour la gestion des véhicules.
 */

router.use(protect);

router.get("/", vehicleController.getAll);
router.get("/:id", vehicleController.getById);

router.post("/",
    authorize("ADMIN", "DIRECTEUR", "CHEF_CHAUFFEUR"),
    (req, res, next) => {
        if (req.headers['content-type']?.includes('multipart/form-data')) {
            return vehicleUpload.single('image')(req, res, next);
        }
        next();
    },
    validateVehicle,
    vehicleController.create
);

router.put("/:id",
    authorize("ADMIN", "DIRECTEUR", "CHEF_CHAUFFEUR"),
    (req, res, next) => {
        if (req.headers['content-type']?.includes('multipart/form-data')) {
            return vehicleUpload.single('image')(req, res, next);
        }
        next();
    },
    validateVehicle,
    vehicleController.update
);

router.delete("/:id", authorize("ADMIN", "DIRECTEUR"), vehicleController.delete);

router.post("/:id/affecter", 
    authorize("ADMIN", "CHEF_CHAUFFEUR"), 
    vehicleController.affecterChauffeur
);

router.get("/:id/affectations", 
    authorize("ADMIN", "DIRECTEUR", "CHEF_CHAUFFEUR"), 
    vehicleController.getAffectations
);

module.exports = router;
