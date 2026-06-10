const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Crée un stockage dynamique
 */
const createStorage = (folder, prefix) => {
    const uploadDir = `uploads/${folder}`;

    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    return multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const ext = path.extname(file.originalname);
            cb(null, `${prefix}-${req.user.uuid}-${uniqueSuffix}${ext}`);
        }
    });
};

/**
 * Filtre fichiers image uniquement
 */
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;

    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Seules les images sont autorisées !'));
    }
};

/**
 * Upload PROFILE
 */
const profileUpload = multer({
    storage: createStorage('profiles', 'profile'),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter
});

/**
 * Upload VEHICLE
 */
const vehicleUpload = multer({
    storage: createStorage('vehicles', 'vehicle'),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
});

/**
 * Upload PANNE
 */
const panneUpload = multer({
    storage: createStorage('pannes', 'panne'),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
});

/**
 * Upload ATELIER (Factures, Devis, Justificatifs)
 */
const atelierUpload = multer({
    storage: createStorage('atelier', 'doc'),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) cb(null, true);
        else cb(new Error('Seuls les formats images et PDF sont autorisés !'));
    }
});

module.exports = {
    profileUpload,
    vehicleUpload,
    panneUpload,
    atelierUpload
};