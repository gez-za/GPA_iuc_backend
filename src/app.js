/**
 * AutoPark IUC - app.js (VERSION SIMPLE)
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/index");
const { createResourceRouter } = require("./routes/resource.routes");

const app = express();

// ✅ CORS SIMPLE (DEV)
app.use(cors({
    origin: true, // accepte toutes les origines (localhost, 127.0.0.1, ports dynamiques)
    credentials: true,
}));

// ✅ IMPORTANT : gérer les requêtes preflight (OPTIONS)
app.options(/.*/, cors())

// ✅ Sécurité (sans bloquer le CORS)
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// ✅ Middlewares
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Routes
const API_PREFIX = process.env.API_PREFIX || "/api/v1";
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/users`, createResourceRouter("users"));
app.use(`${API_PREFIX}/profiles`, createResourceRouter("profiles"));
app.use(`${API_PREFIX}/vehicules`, createResourceRouter("vehicules"));
app.use(`${API_PREFIX}/pannes`, createResourceRouter("pannes"));
app.use(`${API_PREFIX}/ordres_travail`, createResourceRouter("ordres_travail"));
app.use(`${API_PREFIX}/demandes_carburant`, createResourceRouter("demandes_carburant"));
app.use(`${API_PREFIX}/notifications`, createResourceRouter("notifications"));
app.use(`${API_PREFIX}/techniciens`, createResourceRouter("techniciens"));
app.use(`${API_PREFIX}/chauffeurs`, createResourceRouter("chauffeurs"));

// ✅ 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route non trouvée : ${req.originalUrl}`,
    });
});

module.exports = app;
