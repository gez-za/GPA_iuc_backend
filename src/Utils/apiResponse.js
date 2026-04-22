/**
 * ============================================================
 * fleet_iuc IUC - Helpers de réponse API
 * ============================================================
 * Standardise le format de toutes les réponses HTTP.
 * Format : { success, message, data?, error? }
 */

/**
 * Réponse de succès
 * @param {import('express').Response} res
 * @param {number} statusCode - Code HTTP (200, 201, etc.)
 * @param {string} message - Message descriptif
 * @param {object} [data={}] - Données à retourner
 */
const sendSuccess = (res, statusCode, message, data = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Réponse d'erreur
 * @param {import('express').Response} res
 * @param {number} statusCode - Code HTTP (400, 401, 403, 500, etc.)
 * @param {string} message - Message d'erreur
 * @param {object} [errors=null] - Détails des erreurs de validation
 */
const sendError = (res, statusCode, message, errors = null) => {
  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

module.exports = { sendSuccess, sendError };
