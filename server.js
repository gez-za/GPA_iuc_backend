/**
 * ============================================================
 * AutoPark IUC - server.js (vérification binding réseau)
 * ============================================================
 *
 * POINT CRITIQUE : le serveur doit écouter sur 0.0.0.0
 * (toutes interfaces), pas seulement sur 127.0.0.1.
 *
 * Si le serveur écoute sur 127.0.0.1 uniquement :
 *   - Flutter Web (localhost) → ✅ accessible
 *   - Flutter Mobile (IP LAN) → ❌ connexion refusée
 *
 * Si le serveur écoute sur 0.0.0.0 :
 *   - Flutter Web (localhost) → ✅ accessible
 *   - Flutter Mobile (IP LAN) → ✅ accessible
 */

require("dotenv").config();
const app = require("./src/app");
const logger = require("./src/Utils/logger");

require("./src/Config/firebase");

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

// ✅ '0.0.0.0' = écoute sur toutes les interfaces réseau
// ❌ '127.0.0.1' = écoute uniquement sur localhost (mobile ne peut pas atteindre)
const server = app.listen(PORT, "0.0.0.0", () => {
    logger.info("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    logger.info("  🚗  AutoPark IUC — Backend API");
    logger.info(`  📡  http://localhost:${PORT}          ← Flutter Web`);
    logger.info(`  📱  http://192.168.1.118:${PORT}   ← Flutter Mobile`);
    logger.info(`  🌍  Environnement : ${NODE_ENV}`);
    logger.info(`  🔗  Prefix : ${process.env.API_PREFIX || "/api/v1"}`);
    logger.info("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
});

process.on("unhandledRejection", (reason) => {
    logger.error(`[Server] Promesse rejetée : ${reason}`);
    server.close(() => process.exit(1));
});

process.on("uncaughtException", (err) => {
    logger.error(`[Server] Exception non interceptée : ${err.message}`);
    process.exit(1);
});

const shutdown = () => {
    logger.info("[Server] Arrêt gracieux...");
    server.close(() => process.exit(0));
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);