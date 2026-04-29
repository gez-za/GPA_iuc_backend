const logger = require("../Utils/logger");

/**
 * Middleware de gestion globale des erreurs.
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  
  // Log de l'erreur pour le serveur
  logger.error(`[GlobalError] ${err.message}`, { 
    stack: err.stack, 
    details: err.details,
    path: req.path,
    method: req.method
  });

  // Réponse standardisée pour le client
  res.status(statusCode).json({
    success: false,
    message: err.message || "Une erreur interne est survenue.",
    details: err.details || null
  });
};

module.exports = errorHandler;
