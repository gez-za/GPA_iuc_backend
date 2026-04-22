/**
 * fleet_iuc IUC - app.js
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const logger = require("./Utils/logger");

// Import du routeur central
const mainRouter = require("./routes/index");

const app = express();

// ✅ CORS
app.use(cors({
    origin: true,
    credentials: true,
}));

app.options(/.*/, cors());

// ✅ Sécurité
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// ✅ Middlewares
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Servir les fichiers statiques (images de profil)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ✅ Routes Centralisées
const API_PREFIX = process.env.API_PREFIX || "/api/v1";
app.use(API_PREFIX, mainRouter);

// ✅ 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route non trouvée : ${req.originalUrl}`,
    });
});

// ✅ Gestion globale des erreurs
app.use((err, req, res, next) => {
    logger.error(`[AppError] ${err.message}`, { stack: err.stack });
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Erreur interne du serveur",
    });
});

module.exports = app;
