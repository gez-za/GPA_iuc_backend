"use strict";

const { sendError } = require("../Utils/apiResponse");
const usersService = require("../Service/users.service");
const logger = require("../Utils/logger");

const VALID_ROLES = Object.freeze([
  "admin",
  "resp_atelier",
  "chef chauffeur",
  "directeur",
  "chauffeur",
]);

const roleCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const getUserRoleFromDb = async (uid) => {
  const cached = roleCache.get(uid);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.role;
  }

  const user = await usersService.getUserByUid(uid);
  if (!user || !user.role || !VALID_ROLES.includes(user.role)) {
    return null;
  }

  roleCache.set(uid, { role: user.role, expiresAt: Date.now() + CACHE_TTL_MS });
  return user.role;
};

const requireRole = (allowedRoles) => {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    throw new Error("[requireRole] allowedRoles doit être un tableau non vide.");
  }

  const invalidRoles = allowedRoles.filter((role) => !VALID_ROLES.includes(role));
  if (invalidRoles.length > 0) {
    throw new Error(
      `[requireRole] Rôles invalides: ${invalidRoles.join(", ")}`
    );
  }

  return async (req, res, next) => {
    try {
      if (!req.user?.uid) {
        return sendError(res, 401, "Authentification requise.");
      }

      const role = await getUserRoleFromDb(req.user.uid);
      if (!role) {
        return sendError(res, 403, "Profil incomplet ou rôle non assigné.");
      }

      req.user.role = role;
      if (role === "admin" || allowedRoles.includes(role)) {
        return next();
      }

      return sendError(res, 403, `Accès refusé. Rôle requis : ${allowedRoles.join(" ou ")}.`);
    } catch (error) {
      logger.error(`[Role] Erreur vérification rôle: ${error.message}`);
      return sendError(res, 500, "Erreur lors de la vérification des permissions.");
    }
  };
};

const requireAdmin = requireRole(["admin"]);

const invalidateRoleCache = (uid) => {
  roleCache.delete(uid);
};

module.exports = { requireRole, requireAdmin, invalidateRoleCache, VALID_ROLES };
